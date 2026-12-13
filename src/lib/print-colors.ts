// DESIGN.md's light-mode values for the two places that cannot read CSS variables: the email
// HTML (email clients ignore stylesheets) and the PDFs (pdfkit). Each line names its token, and
// tests/unit/design-tokens.test.ts checks that every value equals that token in globals.css, so
// the two never drift. Light mode only: an email or a printed page has no dark mode.
export const PRINT = {
  band: "#0a3f52", // --bg-dark
  primary: "#0e6a86", // --color-primary
  action: "#0b6b45", // --color-action
  onAction: "#ffffff", // --on-action
  lime: "#b7d748", // --color-lime
  page: "#f3f8fa", // --bg-page
  surface: "#ffffff", // --bg-surface
  mutedBg: "#e6eff2", // --bg-muted
  heading: "#0b2a33", // --text-heading
  body: "#0b2a33", // --text-body
  muted: "#48606a", // --text-muted
  inverse: "#ffffff", // --text-inverse
  inverseMuted: "#cde4eb", // --text-inverse-muted
  border: "#d8e5ea", // --border
  success: "#17603f", // --success
  successBg: "#e4f2ea", // --success-bg
  warning: "#8a5a00", // --warning
  warningBg: "#fbf1da", // --warning-bg
  error: "#b42318", // --error
  errorBg: "#fbecea", // --error-bg
} as const;
