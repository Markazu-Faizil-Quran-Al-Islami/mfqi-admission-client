// The WhatsApp button (docs/04-ARCHITECTURE.md → "WhatsApp"): a wa.me link that opens the
// office's own WhatsApp with the message ready to send. Pure and safe in the browser: the words
// (content/messages.json → whatsapp) and each application's values come in as arguments, from
// the server (src/lib/admin/whatsapp-data.ts), so the list sends the templates once and builds
// a link only when one is clicked.
export type WhatsAppTemplate = "received" | "exam" | "absent" | "passed" | "failed" | "admitted";

export type WhatsAppWords = {
  header: string;
  templates: { key: WhatsAppTemplate; label: string; text: string; default_for: string[] }[];
  /** Printed for a value that is missing, never "{name}". */
  empty: string;
};

/** The values a message is filled with, already formatted for people (Bengali digits and dates). */
export type WhatsAppVars = {
  student_name: string;
  reg_no: string;
  exam_date: string | null;
  exam_venue: string | null;
  marks: string | null;
  assigned_class: string | null;
  admission_deadline: string | null;
  admission_no: string | null;
};

export function defaultTemplate(words: WhatsAppWords, status: string): WhatsAppTemplate {
  return words.templates.find((t) => t.default_for.includes(status))?.key ?? "received";
}

export function whatsappText(words: WhatsAppWords, key: WhatsAppTemplate, vars: WhatsAppVars, phones: string): string {
  const all: Record<string, string | null> = { ...vars, phones };
  const fill = (text: string) => text.replace(/\{([a-z_]+)\}/g, (_, k: string) => all[k] ?? words.empty);
  const template = words.templates.find((t) => t.key === key) ?? words.templates[0];
  return `${fill(words.header)}\n\n${fill(template.text)}`;
}

/** https://wa.me/8801XXXXXXXXX?text=… (the number is stored as 01XXXXXXXXX). */
export function whatsappHref(number: string, words: WhatsAppWords, key: WhatsAppTemplate, vars: WhatsAppVars, phones: string): string {
  return `https://wa.me/88${number}?text=${encodeURIComponent(whatsappText(words, key, vars, phones))}`;
}
