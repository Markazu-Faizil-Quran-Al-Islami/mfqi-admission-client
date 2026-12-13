import net from "node:net";

import { afterEach, describe, expect, it, vi } from "vitest";

import { errorText, sendEmail } from "@/lib/mail/send";
import { mailTransport, type Outgoing } from "@/lib/mail/transport";

import { sampleApplication } from "../fixtures/application";

const extras = { phones: "০১৭৭৭-৭৫৪০১১" };

function fakeSupabase() {
  const rows: Record<string, unknown>[] = [];
  const client = { from: (table: string) => ({ insert: async (row: Record<string, unknown>) => (rows.push({ table, ...row }), { error: null }) }) };
  return { rows, client: client as never };
}

/** A tiny SMTP server that refuses every password, as the hosting does with a wrong one. */
function refusingSmtp(): Promise<{ port: number; close: () => void }> {
  return new Promise((resolve) => {
    const server = net.createServer((socket) => {
      socket.write("220 stub ESMTP\r\n");
      socket.on("data", (d) => {
        const line = d.toString();
        if (/^(EHLO|HELO)/i.test(line)) socket.write("250-stub\r\n250 AUTH PLAIN LOGIN\r\n");
        else if (/^AUTH/i.test(line)) socket.write("535 5.7.8 Authentication failed\r\n");
        else if (/^QUIT/i.test(line)) socket.end("221 bye\r\n");
        else socket.write("250 ok\r\n");
      });
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as net.AddressInfo;
      resolve({ port, close: () => server.close() });
    });
  });
}

afterEach(() => vi.unstubAllEnvs());

describe("sendEmail", () => {
  it("logs a wrong SMTP password as failed, and does not throw", async () => {
    const smtp = await refusingSmtp();
    vi.stubEnv("SMTP_HOST", "127.0.0.1");
    vi.stubEnv("SMTP_PORT", String(smtp.port));
    vi.stubEnv("SMTP_SECURE", "false");
    vi.stubEnv("SMTP_USER", "office@example.com");
    vi.stubEnv("SMTP_PASSWORD", "wrong");
    vi.stubEnv("MAIL_FROM", "office@example.com");
    const db = fakeSupabase();
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const outcome = await sendEmail({ kind: "registration", application: sampleApplication, extras, supabase: db.client, attachment: async () => Buffer.from("%PDF-") });
      expect(outcome).toBe("failed");
      expect(db.rows).toHaveLength(1);
      expect(db.rows[0]).toMatchObject({ table: "email_log", kind: "registration", status: "failed", application_id: sampleApplication.id, sent_by: null });
      expect(String(db.rows[0].error)).toMatch(/535|auth/i);
      // Nothing about the applicant, and never the password, in the server log.
      const logged = errors.mock.calls.flat().join(" ");
      expect(logged).not.toContain(sampleApplication.email);
      expect(logged).not.toContain("wrong");
    } finally {
      errors.mockRestore();
      smtp.close();
    }
  });

  it("logs skipped when no SMTP is configured", async () => {
    vi.stubEnv("SMTP_HOST", "");
    vi.stubEnv("MAIL_CAPTURE_DIR", "");
    expect(mailTransport()).toBeNull();
    const db = fakeSupabase();
    expect(await sendEmail({ kind: "registration", application: sampleApplication, extras, supabase: db.client })).toBe("skipped");
    expect(db.rows[0]).toMatchObject({ status: "skipped", error: null });
  });

  it("sends with the PDF attached and logs sent", async () => {
    const sent: Outgoing[] = [];
    const db = fakeSupabase();
    const outcome = await sendEmail({
      kind: "registration",
      application: sampleApplication,
      extras,
      supabase: db.client,
      sentBy: null,
      attachment: async () => Buffer.from("%PDF-1.3"),
      transport: { kind: "capture", send: async (m) => void sent.push(m) },
    });
    expect(outcome).toBe("sent");
    expect(sent[0].to).toBe(sampleApplication.email);
    expect(sent[0].attachments).toEqual([{ filename: "MFQ-26-0042.pdf", content: Buffer.from("%PDF-1.3"), contentType: "application/pdf" }]);
    expect(db.rows[0]).toMatchObject({ status: "sent", error: null });
  });

  it("never writes an email address into the logged error", () => {
    expect(errorText(Object.assign(new Error("Can't send mail - all recipients were rejected: 550 <x@y.org> unknown"), { code: "EENVELOPE", responseCode: 550 })))
      .toBe("EENVELOPE 550: Can't send mail - all recipients were rejected: 550 <[address]> unknown");
  });

  it("refuses the capture folder on Vercel", () => {
    vi.stubEnv("SMTP_HOST", "");
    vi.stubEnv("MAIL_CAPTURE_DIR", "preview/mail");
    vi.stubEnv("VERCEL", "1");
    expect(mailTransport()).toBeNull();
  });
});
