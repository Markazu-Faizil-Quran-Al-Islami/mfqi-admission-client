import Image from "next/image";

import { site } from "@/lib/content";
import { cn } from "@/lib/utils";

type Props = {
  /** The madrasa's name in the page's language; "" in the header, where the name stands beside it */
  alt: string;
  /** How wide it is shown, for `sizes` (DESIGN.md §2: 56px in the header, 48px on phones) */
  sizes: string;
  /** Only the hero logo (CLAUDE.md §0): fetched early, not lazy */
  preload?: boolean;
  /** "hero": the 8px white ring and the soft shadow (--shadow-logo) */
  variant?: "plain" | "hero";
  /** Sets the size (for example size-14 md:size-14) */
  className?: string;
};

/**
 * The round emblem (DESIGN.md §2): always a circle, never stretched, recolored, rotated, cropped
 * or redrawn. 800×800 source; next/image sends the size `sizes` asks for.
 */
export function Logo({
  alt,
  sizes,
  preload = false,
  variant = "plain",
  className,
}: Props) {
  return (
    <Image
      src={site.brand.logo}
      alt={alt}
      width={800}
      height={800}
      sizes={sizes}
      preload={preload}
      data-slot="logo"
      className={cn(
        "aspect-square rounded-full object-cover",
        variant === "hero" && "shadow-xl",
        className,
      )}
    />
  );
}
