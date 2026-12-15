"use client";

// The admin's top bar (docs/02 → "Admin layout"): the menu button on tablets and phones, the page
// title, the registration state as a badge (icon + word, never color alone), the theme switch
// and the user menu (name, role, আমার অ্যাকাউন্ট, লগআউট).
import { ChevronDownIcon, CircleCheckIcon, CircleSlashIcon, LogOutIcon, MenuIcon, UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";

import { signOut } from "@/actions/admin/auth";
import { ThemeSwitch } from "@/components/layout/theme-switch";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { type NavItem, NavList } from "./nav-list";

type Words = {
  open: string;
  navLabel: string;
  close: string;
  registration: string;
  open_state: string;
  closed_state: string;
  user_menu: string;
  account: string;
  logout: string;
  to_dark: string;
  to_light: string;
  brand: string;
};

export function TopBar({
  items,
  titles,
  registrationOpen,
  user,
  words,
}: {
  items: NavItem[];
  titles: Record<string, string>;
  registrationOpen: boolean;
  user: { name: string; role: string };
  words: Words;
}) {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const title =
    titles[path] ??
    Object.entries(titles)
      .filter(([href]) => href !== "/admin" && path.startsWith(`${href}/`))
      .sort((a, b) => b[0].length - a[0].length)[0]?.[1] ??
    "";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 md:px-6">
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetTrigger render={<Button variant="ghost" size="icon" aria-label={words.open} className="lg:hidden" />}>
          <MenuIcon aria-hidden />
        </SheetTrigger>
        <SheetContent side="left" closeLabel={words.close} className="band w-[85%] max-w-xs border-0 bg-band py-6">
          <SheetTitle className="px-6 text-md text-inverse">{words.brand}</SheetTitle>
          <Suspense>
            <NavList items={items} label={words.navLabel} onNavigate={() => setMenuOpen(false)} />
          </Suspense>
        </SheetContent>
      </Sheet>

      <p className="min-w-0 flex-1 truncate text-2xl font-bold text-heading">{title}</p>

      <span
        className={cn(
          "hidden items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold md:inline-flex",
          registrationOpen ? "bg-success-bg text-success" : "bg-surface-muted text-muted",
        )}
      >
        {registrationOpen ? <CircleCheckIcon aria-hidden className="size-4" /> : <CircleSlashIcon aria-hidden className="size-4" />}
        {words.registration}: {registrationOpen ? words.open_state : words.closed_state}
      </span>

      <ThemeSwitch toDark={words.to_dark} toLight={words.to_light} />

      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" className="gap-2 px-3" />}
        >
          <UserIcon aria-hidden className="size-5" />
          {/* The name shown is the start of the button's name (WCAG 2.5.3, label in name); a phone,
              which hides the name, hears only the menu's name. */}
          <span className="hidden max-w-40 truncate md:inline">{user.name}</span>
          <span className="sr-only">{words.user_menu}</span>
          <ChevronDownIcon aria-hidden className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <span className="block truncate font-semibold text-heading">{user.name}</span>
              <span className="block text-sm text-muted">{user.role}</span>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link href="/admin/account" />}>
            <UserIcon aria-hidden />
            {words.account}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => void signOut()}>
            <LogOutIcon aria-hidden />
            {words.logout}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
