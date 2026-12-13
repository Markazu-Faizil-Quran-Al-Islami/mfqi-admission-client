// The Field component's screen-reader words for the admin forms, from content/ui.json.
import "server-only";

import type { FieldWords } from "@/components/forms/field";
import { ui } from "@/lib/content";

export const fieldWords: FieldWords = { required: ui.required, optional: ui.optional, errorPrefix: ui.error_prefix };
