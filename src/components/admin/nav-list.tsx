"use client";

// The admin menu (docs/02 → "Admin layout"): the items a role may use, the pending count on
// "আবেদনসমূহ", and under it one link per active department with its count. Used in the sidebar
// and in the sheet on tablets and phones. Client only to mark the current page.
import {
  BadgeCheckIcon,
  FileTextIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  MailIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";

const ICONS = {
  dashboard: LayoutDashboardIcon,
  applications: FileTextIcon,
  exams: BadgeCheckIcon,
  emails: MailIcon,
  audit: HistoryIcon,
  users: UsersIcon,
  settings: SettingsIcon,
} as const;

export type NavItem = {
  key: keyof typeof ICONS;
  href: string;
  label: string;
  /** Shown as a pill, with its words for screen readers. */
  badge?: { text: string; label: string };
  children?: { id: string; href: string; label: string; count: string }[];
  childrenLabel?: string;
};

export function NavList({ items, label, onNavigate }: { items: NavItem[]; label: string; onNavigate?: () => void }) {
  const path = usePathname();
  const department = useSearchParams().get("department");
  const current = (href: string) => (href === "/admin" ? path === "/admin" : path === href || path.startsWith(`${href}/`));

  return (
    <nav aria-label={label} className="flex flex-col gap-1 px-3">
      {items.map((item) => {
        const Icon = ICONS[item.key];
        const active = current(item.href) && !(item.children && department);
        return (
          <div key={item.key} className="flex flex-col gap-1">
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 items-center gap-3 rounded-md px-3 text-md text-inverse-muted transition-colors hover:bg-hover-on-dark hover:text-inverse",
                active && "bg-hover-on-dark font-semibold text-inverse before:absolute before:inset-y-2 before:start-0 before:w-1 before:rounded-full before:bg-lime",
              )}
            >
              <Icon aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
              <span className="min-w-0 flex-1">{item.label}</span>
              {item.badge && (
                <span className="rounded-full bg-switch-on-dark px-2 py-0.5 text-xs font-semibold text-inverse tabular-nums">
                  <span aria-hidden>{item.badge.text}</span>
                  <span className="sr-only">{item.badge.label}</span>
                </span>
              )}
            </Link>
            {item.children && item.children.length > 0 && (
              <ul aria-label={item.childrenLabel} className="ms-6 flex flex-col gap-0.5 border-s border-line-on-dark ps-2">
                {item.children.map((c) => {
                  const on = path === item.href && department === c.id;
                  return (
                    <li key={c.id}>
                      <Link
                        href={c.href}
                        onClick={onNavigate}
                        aria-current={on ? "page" : undefined}
                        className={cn(
                          "flex min-h-10 items-center gap-2 rounded-md px-3 text-sm text-inverse-muted transition-colors hover:bg-hover-on-dark hover:text-inverse",
                          on && "bg-hover-on-dark font-semibold text-inverse",
                        )}
                      >
                        <span className="min-w-0 flex-1">{c.label}</span>
                        <span className="text-xs tabular-nums">{c.count}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
