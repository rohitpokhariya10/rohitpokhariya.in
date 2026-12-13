import "server-only";

export interface OutgoingMail {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}

export type MailResult = { ok: true } | { ok: false; reason: "not-configured" | "provider-error" };

export interface MailConfig {
  provider: "resend" | "mock";
  from: string;
  apiKey?: string;
}

/**
 * Mail is configured only when MAIL_PROVIDER, MAIL_FROM (a verified sender)
 * and the provider key are all present. "mock" is for tests and never sends.
 */
export function getMailConfig(env: NodeJS.ProcessEnv = process.env): MailConfig | null {
  const provider = env.MAIL_PROVIDER;
  const from = env.MAIL_FROM;
  if (provider === "mock" && from) return { provider, from };
  if (provider === "resend" && from && env.RESEND_API_KEY) return { provider, from, apiKey: env.RESEND_API_KEY };
  return null;
}

export async function sendMail(mail: OutgoingMail, config = getMailConfig()): Promise<MailResult> {
  if (!config) return { ok: false, reason: "not-configured" };
  if (config.provider === "mock") {
    return process.env.MAIL_MOCK_FAIL === "1" ? { ok: false, reason: "provider-error" } : { ok: true };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: config.from, to: [mail.to], reply_to: mail.replyTo, subject: mail.subject, text: mail.text }),
      signal: AbortSignal.timeout(10_000),
    });
    // Never log the message body; status only.
    if (!res.ok) {
      console.warn(`[contact] mail provider responded ${res.status}`);
      return { ok: false, reason: "provider-error" };
    }
    return { ok: true };
  } catch {
    console.warn("[contact] mail provider request failed");
    return { ok: false, reason: "provider-error" };
  }
}
