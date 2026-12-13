// Applicant photos (docs/06-SECURITY.md → "Photos"): a private bucket, random names
// (<yy>/<uuid>.jpg), JPEG only, at most 400 KB. Only the server with the secret key uploads,
// signs URLs and deletes.
import "server-only";

import { randomUUID } from "node:crypto";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

export const PHOTO_MAX_BYTES = 400 * 1024;
const bucket = () => process.env.SUPABASE_PHOTO_BUCKET || "applicant-photos";

/** A JPEG file: it starts with the bytes FF D8 FF. */
export function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/** Uploads the photo; returns its path, or null when the upload failed. */
export async function uploadPhoto(supabase: SupabaseClient<Database>, bytes: Uint8Array): Promise<string | null> {
  const yy = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", year: "2-digit" }).format(new Date());
  const path = `${yy}/${randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(bucket()).upload(path, bytes, { contentType: "image/jpeg", upsert: false });
  return error ? null : path;
}

export async function deletePhoto(supabase: SupabaseClient<Database>, path: string): Promise<void> {
  await supabase.storage.from(bucket()).remove([path]);
}
