import { afterEach, describe, expect, it, vi } from "vitest";
import { notifyNewSubmission } from "@/server/email/notify";
import { submissionEmail } from "@/server/email/submission";
import { parse } from "@/server/http";
import { clientIp, rateLimit } from "@/server/rate-limit";
import { contactSchema } from "@/server/schemas/contact";

const form = { name: " Sara ", email: " Sara@Example.COM ", message: " Hi " };
const submission = {
  id: "id/1",
  name: "Eve\r\nBcc: all@example.com",
  email: "a?bcc=x&y@example.com",
  subject: "",
  message: "<script>alert('1')</script>",
  ipHash: null,
  userAgent: null,
  read: false,
  createdAt: new Date(0),
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("contact form", () => {
  it("trims the fields and lowercases the address", () => {
    expect(parse(contactSchema, form)).toEqual({
      name: "Sara",
      email: "sara@example.com",
      message: "Hi",
    });
  });

  it.each(["o'brien+tag@mail.example.co.uk", "علي@example.com", "info@münchen.de", "a@b.xn--p1ai"])(
    "accepts %s",
    (email) => expect(() => parse(contactSchema, { ...form, email })).not.toThrow(),
  );

  it.each(["a@b", "a b@c.com", "a@b.com, c@d.com", "a\nb@c.com", ".a@b.com", "a..b@c.com", "<a@b.com>"])(
    "refuses %j",
    (email) => expect(() => parse(contactSchema, { ...form, email })).toThrow("email must be an email"),
  );
});

describe("limit", () => {
  const from = (ip: string) =>
    new Request("http://localhost/api/contact", { headers: { "x-real-ip": ip } });

  it("counts each visitor separately", async () => {
    vi.stubEnv("JWT_SECRET", "test");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", undefined);
    vi.stubEnv("KV_REST_API_URL", undefined);
    const limit = rateLimit("contact-test", 3, 900);
    const send = (ip: string) => limit.consume(clientIp(from(ip))!, "Too many");

    for (let i = 0; i < 3; i++) await send("203.0.113.1");
    await expect(send("203.0.113.1")).rejects.toMatchObject({ status: 429 });
    await expect(send("203.0.113.2")).resolves.toBeUndefined();
  });
});

describe("notification", () => {
  it("treats the visitor's text as text", () => {
    const email = submissionEmail(submission, "https://site.example/");
    expect(email.subject).toBe("New portfolio contact submission from Eve Bcc: all@example.com");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain('href="mailto:a%3Fbcc%3Dx%26y@example.com"');
    expect(email.text).toContain("https://site.example/admin/contact?submission=id%2F1");
  });

  it("never fails, whatever the email service does", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("RESEND_API_KEY", "secret-key");
    vi.stubEnv("ADMIN_NOTIFICATION_EMAIL", "owner@example.com");
    for (const fetch of [
      async () => new Response("bad key", { status: 401 }),
      async () => Promise.reject(new Error("offline")),
    ]) {
      vi.stubGlobal("fetch", fetch);
      await expect(notifyNewSubmission(submission)).resolves.toBeUndefined();
    }
    expect(log).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(log.mock.calls)).not.toContain("secret-key");
  });
});
