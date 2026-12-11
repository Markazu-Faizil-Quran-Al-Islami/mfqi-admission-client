// The public site (docs/00-PERFORMANCE.md §1). Every page under (site) must be produced at
// build time: the build fails if one reads cookies, headers, server-side search params or
// uncached data. Never remove or weaken this line.
export const ensureStatic = "navigation";

// The public header and footer arrive in Phase 2.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return children;
}
