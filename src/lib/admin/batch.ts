// What one batch call of a bulk email action answers (docs/04 → "Bulk exam scheduling"): the
// browser sends at most BATCH ids per call and adds up the answers. Shared by the exam date, the
// result publication and "mark everyone absent".
export const BATCH = 10;

export type BatchResult = {
  ok: boolean;
  message?: string;
  /** A field of the dialog's form the server refused (only on the first batch). */
  field?: string;
  sent: string[];
  failed: string[];
  notSent: string[];
  skipped: string[];
};

export const batchRefused = (message: string, field?: string): BatchResult => ({ ok: false, message, field, sent: [], failed: [], notSent: [], skipped: [] });
