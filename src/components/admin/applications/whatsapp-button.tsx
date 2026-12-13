"use client";

// The মেসেজ button (docs/02 → "Applications list"; docs/04 → "WhatsApp"): opens the office's
// WhatsApp with the template that fits the status; the menu beside it offers the others. A
// normal link in a new tab; the click is written to the audit log.
import { ChevronDownIcon, MessageCircleIcon } from "lucide-react";

import { logWhatsApp } from "@/actions/admin/applications";
import { buttonVariants } from "@/components/ui/button-variants";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { defaultTemplate, whatsappHref, type WhatsAppTemplate, type WhatsAppVars, type WhatsAppWords } from "@/lib/whatsapp";

export type WhatsAppProps = {
  id: string;
  number: string;
  status: string;
  vars: WhatsAppVars;
  words: WhatsAppWords;
  phones: string;
  label: string;
  otherLabel: string;
  size?: "sm" | "default";
  /** Icon-only main button with this accessible name (the list's table). */
  iconLabel?: string;
};

export function WhatsAppButton({ id, number, status, vars, words, phones, label, otherLabel, size = "sm", iconLabel }: WhatsAppProps) {
  const main = defaultTemplate(words, status);
  const href = (key: WhatsAppTemplate) => whatsappHref(number, words, key, vars, phones);
  const log = (key: WhatsAppTemplate) => void logWhatsApp(id, key);
  return (
    <span className="inline-flex items-center">
      <a
        href={href(main)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => log(main)}
        aria-label={iconLabel}
        title={iconLabel}
        className={cn(buttonVariants({ variant: "outline", size: iconLabel ? "icon" : size }), "rounded-e-none", iconLabel && "w-11 md:w-10")}
      >
        <MessageCircleIcon aria-hidden />
        {!iconLabel && label}
      </a>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={otherLabel}
          className={cn(buttonVariants({ variant: "outline", size }), "-ms-px rounded-s-none px-2.5")}
        >
          <ChevronDownIcon aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto min-w-56">
          {words.templates.map((t) => (
            <DropdownMenuItem
              key={t.key}
              render={<a href={href(t.key)} target="_blank" rel="noopener noreferrer" />}
              onClick={() => log(t.key)}
            >
              {t.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </span>
  );
}
