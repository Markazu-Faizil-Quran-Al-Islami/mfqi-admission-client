import { Fragment } from "react";

const TODO = /(\{\{TODO:[^}]*\}\})/;

/**
 * Content text with its {{TODO: …}} markers shown highlighted, as docs/03-CONTENT.md asks of a
 * preview: the marker itself is shown, and no new words. A production build never gets here with
 * a marker, because the content gate (CONTENT_MODE=production) fails first.
 */
export function MarkedText({ text }: { text: string }) {
  return text.split(TODO).map((part, i) =>
    TODO.test(part) ? (
      <mark key={i} lang="en" dir="ltr" className="rounded-sm bg-warning-bg px-1.5 py-0.5 font-medium text-warning">
        {part}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
