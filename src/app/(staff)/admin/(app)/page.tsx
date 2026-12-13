// /admin, the dashboard. Phase 5 builds its first row (docs/07 → Phase 7): the total and one card
// per department, each with a line icon, its count, its name and "তালিকা দেখুন". The charts,
// breakdowns and lists follow in Phase 7.
import { BookOpenIcon, LayersIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { loadCounts } from "@/lib/admin/data";
import { requireStaff } from "@/lib/admin/guard";
import { toBn } from "@/lib/bn";
import { admin } from "@/lib/content";

export const metadata = { title: admin.dashboard.title };

function Card({ icon: Icon, count, name, href, label }: { icon: typeof LayersIcon; count: number; name: string; href: string; label: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-surface p-5 ring-1 ring-line">
      <Icon aria-hidden className="size-6 text-primary" strokeWidth={1.75} />
      <p className="text-7xl font-bold text-heading tabular-nums">{toBn(count)}</p>
      <p className="text-md font-medium text-body">{name}</p>
      <Link href={href} className="mt-auto inline-flex min-h-11 items-center text-md font-semibold text-primary underline underline-offset-4">
        {label}
      </Link>
    </div>
  );
}

async function Cards() {
  const ctx = await requireStaff();
  const counts = await loadCounts(ctx);
  const w = admin.dashboard;
  const departments = counts.by_department.filter((d) => d.is_active);
  return (
    <section aria-labelledby="dashboard-title" className="flex flex-col gap-4">
      <h1 id="dashboard-title" className="sr-only">{w.title}</h1>
      {counts.total === 0 && <p className="text-md text-muted">{w.empty}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card icon={LayersIcon} count={counts.total} name={w.total} href="/admin/applications" label={w.view_list} />
        {departments.map((d) => (
          <Card key={d.id} icon={BookOpenIcon} count={d.count} name={d.name} href={`/admin/applications?department=${d.id}`} label={w.view_list} />
        ))}
      </div>
    </section>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-44" />)}</div>}>
      <Cards />
    </Suspense>
  );
}
