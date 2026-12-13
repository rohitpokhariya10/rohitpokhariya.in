export const CONTACT_LIMITS = { name: 80, email: 254, message: 4000, minMessage: 10 } as const;

export interface ContactInput {
  name: string;
  email: string;
  message: string;
  /** Honeypot: real people never fill this. */
  company?: string;
}

export type ContactErrors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function isValidEmail(value: string): boolean {
  return value.length <= CONTACT_LIMITS.email && EMAIL_RE.test(value) && !/[\r\n]/.test(value);
}

export function validateContact(input: ContactInput): { ok: true; data: ContactInput } | { ok: false; errors: ContactErrors } {
  const name = input.name.trim().replace(/[\r\n]+/g, " ");
  const email = input.email.trim();
  const message = input.message.trim();
  const errors: ContactErrors = {};
  if (!name) errors.name = "Enter your name.";
  else if (name.length > CONTACT_LIMITS.name) errors.name = `Keep your name under ${CONTACT_LIMITS.name} characters.`;
  if (!email) errors.email = "Enter your email address.";
  else if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
  if (message.length < CONTACT_LIMITS.minMessage)
    errors.message = `Write at least ${CONTACT_LIMITS.minMessage} characters.`;
  else if (message.length > CONTACT_LIMITS.message)
    errors.message = `Keep your message under ${CONTACT_LIMITS.message} characters.`;
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { name, email, message } };
}
