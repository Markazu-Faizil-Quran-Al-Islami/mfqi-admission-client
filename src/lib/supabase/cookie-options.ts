// The session cookies' options, shared by proxy.ts and the admin's server client: httpOnly
// (no browser script reads the session), Secure in production, SameSite=Lax. Browsers accept
// Secure cookies on http://localhost, so local runs need no exception.
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
