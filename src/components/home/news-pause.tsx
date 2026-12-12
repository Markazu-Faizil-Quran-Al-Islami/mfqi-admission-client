"use client";

import { useState } from "react";

type Props = {
  pause: string;
  play: string;
  /** Icons are drawn on the server and passed in, so they add no JavaScript here */
  pauseIcon: React.ReactNode;
  playIcon: React.ReactNode;
};

/**
 * The news strip's pause button (DESIGN.md §7): it stops and restarts the one motion that runs
 * by itself (DESIGN.md §9) by setting data-paused on the strip; the movement is CSS
 * (globals.css, .news). With reduced motion there is no movement, so there is no button.
 */
export function NewsPause({ pause, play, pauseIcon, playIcon }: Props) {
  const [paused, setPaused] = useState(false);
  return (
    <button
      type="button"
      onClick={(event) => {
        event.currentTarget.closest("[data-news]")?.toggleAttribute("data-paused", !paused);
        setPaused(!paused);
      }}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-heading transition-colors hover:bg-surface-muted motion-reduce:hidden [&_svg]:size-4.5"
    >
      {paused ? playIcon : pauseIcon}
      <span className="sr-only">{paused ? play : pause}</span>
    </button>
  );
}
