import { cn } from "@/lib/utils";

type Props = {
  as?: "header" | "section" | "footer" | "div" | "aside";
  className?: string;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">;

/**
 * The dark band (DESIGN.md §8.1): the hero, the admission band, the footer, the admin sidebar.
 * Flat --bg-dark: no gradient, no pattern. White text, and the `.band` class turns the focus
 * ring white for everything inside.
 */
export function Band({
  as: Tag = "div",
  className,
  children,
  ...props
}: Props) {
  return (
    <Tag
      className={cn("band relative isolate bg-band text-inverse", className)}
      {...props}
    >
      {children}
    </Tag>
  );
}
