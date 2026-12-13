// An applicant's photo, or the initials when there is none (docs/02 → "One application").
// The photo comes from a 60-second signed URL of the private bucket (docs/06 → "Photos"); it is
// shown with a plain <img>: next/image's optimizer would keep a child's photo in the shared
// image cache, which applicant data must never enter (docs/00 §2).
import { initials } from "@/lib/admin/initials";
import { cn } from "@/lib/utils";

export function Avatar({ url, name, size = "sm", className }: { url?: string | null; name: string; size?: "sm" | "lg"; className?: string }) {
  const box = size === "lg" ? "size-24 text-3xl" : "size-10 text-md";
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- private, short-lived URL; see above
      <img
        src={url}
        alt=""
        width={size === "lg" ? 96 : 40}
        height={size === "lg" ? 96 : 40}
        loading={size === "lg" ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        className={cn("shrink-0 rounded-full bg-surface-muted object-cover ring-1 ring-line", box, className)}
      />
    );
  }
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center rounded-full bg-info-bg font-bold text-info", box, className)}>
      {initials(name)}
    </span>
  );
}
