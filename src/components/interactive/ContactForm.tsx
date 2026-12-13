"use client";
import { useActionState, useRef, useState } from "react";
import { CheckCircle2, Copy, Mail, Send, TriangleAlert } from "lucide-react";
import { profile } from "@/data/portfolio";
import { CONTACT_LIMITS, validateContact, type ContactErrors } from "@/lib/contact";
import { mailtoDraft } from "@/lib/site";
import { sendContact, type ContactState } from "@/app/(site)/contact/actions";

const field =
  "w-full border border-line bg-chip px-3 py-3 text-[12px] text-fg outline-none transition-colors placeholder:text-soft-label focus:border-blue-500/60 focus-visible:ring-2 focus-visible:ring-blue-500/20 aria-[invalid=true]:border-rose-500/70";
const labelCls = "mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-soft-label";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [clientErrors, setClientErrors] = useState<ContactErrors>({});
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const errors: ContactErrors = state.status === "invalid" ? { ...state.errors, ...clientErrors } : clientErrors;

  const draft = mailtoDraft({
    subject: `Portfolio message from ${values.name.trim() || "a visitor"}`,
    body: `${values.message.trim()}\n\n— ${values.name.trim()} <${values.email.trim()}>`,
  });
  const copyText = `To: ${profile.email}\nFrom: ${values.name} <${values.email}>\n\n${values.message}`;

  if (state.status === "success") {
    return (
      <div role="status" className="flex min-h-[300px] items-center justify-center border border-blue-500/30 bg-blue-500/10 p-6 text-center text-blue-800 dark:text-blue-200">
        <div>
          <CheckCircle2 className="mx-auto mb-3 size-8 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <h3 className="text-[15px] font-semibold">Message sent</h3>
          <p className="mt-1 text-xs">Thanks, {values.name.trim()}. Rohit will reply to {values.email.trim()}.</p>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      onSubmit={(e) => {
        const v = validateContact(values);
        if (!v.ok) {
          e.preventDefault();
          setClientErrors(v.errors);
          const first = Object.keys(v.errors)[0];
          formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        } else setClientErrors({});
      }}
      className="space-y-5"
      aria-describedby="contact-status"
    >
      {/* honeypot: hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {(["name", "email", "message"] as const).map((k) => {
        const id = `contact-${k}`;
        const err = errors[k];
        const common = {
          id,
          name: k,
          required: true,
          value: values[k],
          "aria-invalid": err ? true : undefined,
          "aria-describedby": err ? `${id}-error` : undefined,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [k]: e.target.value })),
          className: field,
        };
        return (
          <div key={k}>
            <label htmlFor={id} className={labelCls}>
              {k === "name" ? "Your Name" : k === "email" ? "Email Address" : "Message"}
            </label>
            {k === "message" ? (
              <textarea {...common} rows={6} maxLength={CONTACT_LIMITS.message} placeholder="Tell me about your project, idea, or opportunity..." className={`${field} resize-none`} />
            ) : (
              <input
                {...common}
                type={k === "email" ? "email" : "text"}
                autoComplete={k === "email" ? "email" : "name"}
                maxLength={k === "email" ? CONTACT_LIMITS.email : CONTACT_LIMITS.name}
                placeholder={k === "email" ? "you@example.com" : "Your name"}
              />
            )}
            {err && (
              <p id={`${id}-error`} className="mt-1.5 text-[12px] text-rose-600 dark:text-rose-400">
                {err}
              </p>
            )}
          </div>
        );
      })}

      <div id="contact-status" role="status" aria-live="polite">
        {state.status === "error" && (
          <p className="flex items-start gap-2 border border-rose-500/30 bg-rose-500/10 p-3 text-[12.5px] text-rose-700 dark:text-rose-300">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            The message could not be sent. Nothing was delivered. Try again, or email {profile.email} directly.
          </p>
        )}
        {state.status === "limited" && (
          <p className="border border-amber-500/30 bg-amber-500/10 p-3 text-[12.5px] text-amber-800 dark:text-amber-300">
            Too many messages from this connection. Please wait a few minutes or email {profile.email} directly.
          </p>
        )}
        {state.status === "fallback" && (
          <div className="space-y-3 border border-line bg-chip p-4 text-[12.5px] text-muted">
            <p>
              <strong className="text-fg">The form can’t send email from this site yet.</strong> Nothing has been sent. Open a pre-filled draft in your email app, or copy the
              message and send it to {profile.email}.
            </p>
            <div className="flex flex-wrap gap-2">
              <a href={draft} className="inline-flex items-center gap-2 bg-fg px-4 py-2 text-[12px] font-semibold text-bg hover:opacity-90">
                <Mail className="size-3.5" aria-hidden="true" /> Open email app
              </a>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(copyText);
                    setCopied("ok");
                  } catch {
                    setCopied("fail");
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-2 border border-line bg-bg px-4 py-2 text-[12px] font-semibold text-fg hover:bg-hover"
              >
                <Copy className="size-3.5" aria-hidden="true" /> Copy message
              </button>
            </div>
            {copied === "ok" && <p>Message copied. Paste it into an email to {profile.email}.</p>}
            {copied === "fail" && <p>Copying was blocked by the browser. Select the text in the form and copy it manually.</p>}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-fg px-6 py-3 text-[12px] font-semibold text-bg transition-all duration-200 hover:-translate-y-0.5 hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send Message"}
        <Send className="size-3.5" aria-hidden="true" />
      </button>
    </form>
  );
}
