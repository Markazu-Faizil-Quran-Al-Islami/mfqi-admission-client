// The look of every text field (DESIGN.md §7): 48px tall (set by each control), 1px field border,
// --radius-field, surface background. The focus ring is the global one (globals.css).
// aria-invalid turns the border to the error color. Read-only is matched by the attribute:
// :read-only also matches every <select> and button.
//
// A module of its own, with no imports: the home page's contact form uses it, and importing it
// from input.tsx would send Base UI's input to the home page (docs/00-PERFORMANCE.md §4).
export const fieldControl =
  "w-full min-w-0 rounded-md border border-field bg-surface px-4 text-base text-body transition-colors placeholder:text-muted hover:border-body disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-50 [&[readonly]]:border-transparent [&[readonly]]:bg-surface-muted [&[readonly]]:hover:border-transparent aria-invalid:border-error aria-invalid:hover:border-error";
