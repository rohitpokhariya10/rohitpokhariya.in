"use server";
import { headers } from "next/headers";
import { profile } from "@/data/portfolio";
import { validateContact, type ContactErrors } from "@/lib/contact";
import { getMailConfig, sendMail } from "@/lib/server/mail";
import { rateLimit } from "@/lib/server/rate-limit";

export type ContactState =
  | { status: "idle" }
  | { status: "invalid"; errors: ContactErrors }
  | { status: "success" }
  | { status: "fallback" }
  | { status: "limited" }
  | { status: "error" };

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  const input = {
    name: String(form.get("name") ?? ""),
    email: String(form.get("email") ?? ""),
    message: String(form.get("message") ?? ""),
    company: String(form.get("company") ?? ""),
  };
  // Honeypot filled: pretend nothing happened, send nothing.
  if (input.company) return { status: "error" };

  const result = validateContact(input);
  if (!result.ok) return { status: "invalid", errors: result.errors };

  const config = getMailConfig();
  if (!config) return { status: "fallback" };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "local";
  const limit = Number(process.env.CONTACT_RATE_LIMIT ?? 3);
  if (!rateLimit(`contact:${ip}`, { limit }).ok) return { status: "limited" };

  const { name, email, message } = result.data;
  const mockFail = config.provider === "mock" && message.includes("[mock-fail]");
  const sent = mockFail
    ? ({ ok: false, reason: "provider-error" } as const)
    : await sendMail(
        {
          to: profile.email,
          replyTo: email,
          subject: `Portfolio message from ${name}`,
          text: `${message}\n\n— ${name} <${email}>\nSent from the contact form at ${profile.origin}/contact`,
        },
        config,
      );
  return sent.ok ? { status: "success" } : { status: "error" };
}
