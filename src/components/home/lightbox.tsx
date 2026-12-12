"use client";

import { useRef, type ReactNode } from "react";

/**
 * The gallery's lightbox (DESIGN.md §7, photo tile and lightbox): a native modal <dialog>. The
 * tiles and the slides are rendered on the server and passed in; this only opens the dialog on the
 * tile that was pressed ([data-photo]), marks the slide to show ([data-current], globals.css),
 * moves with the previous / next buttons and the arrow keys (mirrored in right to left), and
 * closes on Escape (native), the close button or a click on the backdrop. The browser returns
 * focus to the tile when the dialog closes.
 */
export function Lightbox({
  label,
  close,
  previous,
  next,
  closeIcon,
  previousIcon,
  nextIcon,
  tiles,
  slides,
}: {
  /** The dialog's name: the section title */
  label: string;
  close: string;
  previous: string;
  next: string;
  closeIcon: ReactNode;
  previousIcon: ReactNode;
  nextIcon: ReactNode;
  tiles: ReactNode;
  slides: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const current = useRef(0);

  function show(index: number) {
    const d = dialog.current;
    if (!d) return;
    const all = d.querySelectorAll("[data-slide]");
    current.current = (index + all.length) % all.length;
    all.forEach((slide, i) => slide.toggleAttribute("data-current", i === current.current));
    if (!d.open) {
      d.showModal();
      // The page behind does not scroll (globals.css, html[data-sheet-open])
      document.documentElement.dataset.sheetOpen = "";
    }
  }

  const nav = "absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-heading ring-1 ring-line transition-colors hover:bg-surface-muted";

  return (
    <div
      onClick={(event) => {
        const tile = (event.target as Element).closest("[data-photo]");
        if (tile) show(Number(tile.getAttribute("data-photo")));
      }}
    >
      {tiles}
      <dialog
        ref={dialog}
        aria-label={label}
        className="lightbox"
        onClose={() => delete document.documentElement.dataset.sheetOpen}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          const forward = (event.key === "ArrowRight") === (document.dir !== "rtl");
          show(current.current + (forward ? 1 : -1));
        }}
      >
        <div className="relative px-4 pt-16 pb-6 md:px-16">
          <button
            type="button"
            aria-label={close}
            onClick={() => dialog.current?.close()}
            className="absolute end-3 top-3 flex size-11 items-center justify-center rounded-full text-heading transition-colors hover:bg-surface-muted"
          >
            {closeIcon}
          </button>
          <button type="button" aria-label={previous} onClick={() => show(current.current - 1)} className={`${nav} start-2`}>
            {previousIcon}
          </button>
          {/* The new picture's caption is read when the slide changes */}
          <div aria-live="polite">{slides}</div>
          <button type="button" aria-label={next} onClick={() => show(current.current + 1)} className={`${nav} end-2`}>
            {nextIcon}
          </button>
        </div>
      </dialog>
    </div>
  );
}
