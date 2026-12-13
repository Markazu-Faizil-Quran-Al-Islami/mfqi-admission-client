// The mail transport (docs/04-ARCHITECTURE.md: Nodemailer over the owner's hosting SMTP, owner
// decision D-3). Server-only: it holds SMTP_PASSWORD, which is never logged.
//
//   SMTP_HOST set          → SMTP, with short timeouts so a slow server never holds a request.
//   MAIL_CAPTURE_DIR set   → local tests only: each message is written to that folder as .eml
//                            and .html, never sent. Refused on Vercel, where it would put an
//                            applicant's details on disk.
//   neither                → null: the email is logged as "skipped".
import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import nodemailer from "nodemailer";

export type Outgoing = {
  from: string;
  replyTo?: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments: { filename: string; content: Buffer; contentType: string }[];
};

export type Transport = { kind: "smtp" | "capture"; send: (m: Outgoing) => Promise<void> };

export function mailTransport(): Transport | null {
  const host = process.env.SMTP_HOST;
  if (host) {
    const port = Number(process.env.SMTP_PORT || 465);
    const smtp = nodemailer.createTransport({
      host,
      port,
      secure: (process.env.SMTP_SECURE ?? String(port === 465)) === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD ?? "" } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
    return { kind: "smtp", send: async (m) => void (await smtp.sendMail(m)) };
  }

  const dir = process.env.MAIL_CAPTURE_DIR;
  if (dir && !process.env.VERCEL) {
    const stream = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "unix" });
    return {
      kind: "capture",
      send: async (m) => {
        const info = await stream.sendMail(m);
        await mkdir(dir, { recursive: true });
        const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        await writeFile(path.join(dir, `${name}.eml`), info.message as Buffer);
        await writeFile(path.join(dir, `${name}.html`), m.html);
      },
    };
  }
  return null;
}

/** The sender, as the hosting's mailbox will accept it. */
export const mailFrom = () => process.env.MAIL_FROM || "";
export const mailReplyTo = () => process.env.MAIL_REPLY_TO || undefined;

/** At most this many emails a minute, below the hosting's hourly limit (docs/10, I-6). */
export const mailMaxPerMinute = () => Math.max(1, Number(process.env.MAIL_MAX_PER_MINUTE) || 20);
