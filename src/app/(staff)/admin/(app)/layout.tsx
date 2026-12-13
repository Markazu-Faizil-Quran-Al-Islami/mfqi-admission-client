// The admin shell (docs/02 → "Admin layout"): the sidebar on the dark band (264px; a sheet on
// tablets and phones), the top bar, the page. The session is read inside <Suspense> (Cache
// Components); requireStaff() runs here and again in every page and action.
import { Suspense } from "react";

import { ShellSkeleton } from "@/components/admin/shell-skeleton";
import { TopBar } from "@/components/admin/top-bar";
import { NavList } from "@/components/admin/nav-list";
import { Logo } from "@/components/brand/logo";
import { Toaster } from "@/components/ui/sonner";
import { requireStaff } from "@/lib/admin/guard";
import { loadCounts, loadRegistrationOpen, navFor, roleLabel, TITLES } from "@/lib/admin/data";
import { admin, site, ui } from "@/lib/content";

async function Shell({ children }: { children: React.ReactNode }) {
  const ctx = await requireStaff();
  const [counts, open] = await Promise.all([loadCounts(ctx), loadRegistrationOpen(ctx)]);
  const items = navFor(ctx, counts);
  const w = admin;
  return (
    <div className="min-h-dvh bg-page lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="band sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto bg-band py-5 lg:flex">
        <div className="flex items-center gap-3 px-6">
          <Logo alt="" sizes="40px" className="size-10" />
          <div className="min-w-0">
            <p className="truncate text-md font-semibold text-inverse">{site.institution.short_name_bn}</p>
            <p className="text-sm text-inverse-muted">{w.nav.admin_label}</p>
          </div>
        </div>
        <Suspense>
          <NavList items={items} label={w.nav.label} />
        </Suspense>
      </aside>
      <div className="flex min-w-0 flex-col">
        <TopBar
          items={items}
          titles={TITLES}
          registrationOpen={open}
          user={{ name: ctx.fullName, role: roleLabel(ctx.role) }}
          words={{
            open: w.nav.open,
            navLabel: w.nav.label,
            close: w.common.close,
            registration: w.top_bar.registration,
            open_state: w.top_bar.registration_open,
            closed_state: w.top_bar.registration_closed,
            user_menu: w.top_bar.user_menu,
            account: w.top_bar.account,
            logout: w.top_bar.logout,
            to_dark: ui.theme.to_dark,
            to_light: ui.theme.to_light,
            brand: site.institution.short_name_bn,
          }}
        />
        <main className="mx-auto flex w-full max-w-admin flex-col gap-6 px-4 py-6 md:px-6">{children}</main>
      </div>
      <Toaster closeLabel={w.common.close} />
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
