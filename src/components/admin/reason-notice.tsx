"use client";

// Why the sign-in page was opened (?reason=expired | no-access | link), read in the browser so
// the page itself stays static.
import { useSearchParams } from "next/navigation";

export function ReasonNotice({ words }: { words: Record<string, string> }) {
  const reason = useSearchParams().get("reason");
  const text = reason ? words[reason] : undefined;
  if (!text) return null;
  return (
    <p role="status" className="rounded-md bg-warning-bg px-4 py-3 text-md text-warning">
      {text}
    </p>
  );
}
