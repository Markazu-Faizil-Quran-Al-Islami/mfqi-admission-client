"use client";

import { useRef } from "react";

type Props = {
  /** The menu's name: the button's label and the sheet's name (docs/11-HOMEPAGE.md §6) */
  label: string;
  closeLabel: string;
  /** Icons are drawn on the server and passed in, so they add no JavaScript here */
  menuIcon: React.ReactNode;
  closeIcon: React.ReactNode;
  /** The language button and the theme switch, at the start of the sheet's top row (phones) */
  tools?: React.ReactNode;
  /** The menu's links, rendered on the server */
  children: React.ReactNode;
};

/**
 * The menu sheet of the home page at ≤ 1240px (DESIGN.md §7): a native modal <dialog>, so the
 * browser traps focus, makes the page inert, closes on Escape and returns focus to the button.
 * It slides in from the inline end, so on /ar it opens from the left (globals.css, .menu-sheet).
 * It also closes when a link is followed or the backdrop is clicked. While it is open the page
 * behind does not scroll (globals.css, html[data-sheet-open]).
 */
export function MenuSheet({ label, closeLabel, menuIcon, closeIcon, tools, children }: Props) {
  const sheet = useRef<HTMLDialogElement>(null);
  const close = () => sheet.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          document.documentElement.toggleAttribute("data-sheet-open", true);
          sheet.current?.showModal();
        }}
        className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-md text-heading shadow-[inset_0_0_0_1.5px_var(--border)] transition-colors before:absolute before:-inset-1 before:content-[''] hover:bg-surface-muted md:size-11.5 [&_svg]:size-5 md:[&_svg]:size-5.5"
      >
        {menuIcon}
        <span className="sr-only">{label}</span>
      </button>
      <dialog
        ref={sheet}
        aria-label={label}
        className="menu-sheet"
        // Every way of closing (Escape, a link, the backdrop, the close button) ends here.
        onClose={() => document.documentElement.removeAttribute("data-sheet-open")}
        onClick={(event) => {
          // The dialog has no padding of its own: a click on it is a click on the backdrop.
          const target = event.target as Element;
          if (target === event.currentTarget || target.closest("a")) close();
        }}
      >
        <div className="flex h-full flex-col gap-2 p-4">
          {/* The top row: on phones the language button and the theme switch at the start, the
              close button at the end (owner, 2026-12-12); from 761px they are in the header. */}
          <div className="flex items-center gap-2">
            {tools && <div className="flex items-center gap-2 md:hidden">{tools}</div>}
            <button
              type="button"
              onClick={close}
              className="ms-auto inline-flex size-11 items-center justify-center rounded-full text-heading transition-colors hover:bg-surface-muted [&_svg]:size-5"
            >
              {closeIcon}
              <span className="sr-only">{closeLabel}</span>
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
