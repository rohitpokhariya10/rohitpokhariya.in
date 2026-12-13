import { afterEach, describe, expect, it, vi } from "vitest";
import { CONTACT_LIMITS, isValidEmail, validateContact } from "@/lib/contact";
import { rateLimit, resetRateLimits } from "@/lib/server/rate-limit";
import { getMailConfig, sendMail } from "@/lib/server/mail";

const ok = { name: "Asha", email: "asha@example.com", message: "Hello, I have a project for you." };

describe("contact validation", () => {
  it("accepts a valid message", () => {
    expect(validateContact(ok)).toMatchObject({ ok: true });
  });
  it("rejects missing, invalid and oversized fields", () => {
    const r = validateContact({ name: " ", email: "nope", message: "short" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["email", "message", "name"]);
    expect(validateContact({ ...ok, message: "x".repeat(CONTACT_LIMITS.message + 1) }).ok).toBe(false);
    expect(validateContact({ ...ok, name: "x".repeat(CONTACT_LIMITS.name + 1) }).ok).toBe(false);
  });
  it("blocks header injection in reply-to", () => {
    expect(isValidEmail("a@b.co\nBcc: x@y.z")).toBe(false);
    expect(isValidEmail("a@b.co")).toBe(true);
  });
});

describe("rate limit", () => {
  afterEach(() => resetRateLimits());
  it("allows three per window then blocks, and resets after the window", () => {
    const now = 1_000_000;
    expect(rateLimit("ip", { now }).ok).toBe(true);
    expect(rateLimit("ip", { now }).ok).toBe(true);
    expect(rateLimit("ip", { now }).ok).toBe(true);
    expect(rateLimit("ip", { now }).ok).toBe(false);
    expect(rateLimit("other", { now }).ok).toBe(true);
    expect(rateLimit("ip", { now: now + 10 * 60_000 + 1 }).ok).toBe(true);
  });
});

describe("mail configuration", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("is unconfigured without provider, sender and key", () => {
    expect(getMailConfig({} as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(getMailConfig({ MAIL_PROVIDER: "resend", MAIL_FROM: "a@b.co" } as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(getMailConfig({ MAIL_PROVIDER: "resend", MAIL_FROM: "a@b.co", RESEND_API_KEY: "k" } as unknown as NodeJS.ProcessEnv)).toMatchObject({ provider: "resend" });
  });
  it("reports not-configured without sending", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect(await sendMail({ to: "x@y.z", replyTo: "a@b.co", subject: "s", text: "t" }, null)).toEqual({ ok: false, reason: "not-configured" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it("sends through a mocked provider with reply-to and reports provider failures", async () => {
    const calls: { body: string }[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_u: string, init: { body: string }) => (calls.push(init), new Response("{}", { status: 200 }))));
    const cfg = { provider: "resend" as const, from: "site@example.com", apiKey: "test" };
    expect(await sendMail({ to: "rohit@example.com", replyTo: "a@b.co", subject: "s", text: "t" }, cfg)).toEqual({ ok: true });
    expect(JSON.parse(calls[0].body)).toMatchObject({ reply_to: "a@b.co", to: ["rohit@example.com"], from: "site@example.com" });
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 500 })));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await sendMail({ to: "r@e.com", replyTo: "a@b.co", subject: "s", text: "SECRET BODY" }, cfg)).toEqual({ ok: false, reason: "provider-error" });
    expect(warn.mock.calls.flat().join(" ")).not.toContain("SECRET BODY");
    warn.mockRestore();
  });
});
