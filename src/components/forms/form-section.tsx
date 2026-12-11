import { cn } from "@/lib/utils"

type Props = {
  title: string
  /** content/form.json → sections[].title_ar, shown on the right in gold text */
  titleAr?: string
  /** Heading level inside the page (default h2) */
  as?: "h2" | "h3"
  className?: string
  children: React.ReactNode
}

/**
 * One card per form section (DESIGN.md §7): its title bar is muted with a 3px primary line on
 * the left and the Arabic title on the right in --accent-text, as on the paper form.
 */
export function FormSection({ title, titleAr, as: Heading = "h2", className, children }: Props) {
  return (
    <section className={cn("overflow-hidden rounded-md border border-line bg-surface shadow-md", className)}>
      <div className="flex items-center justify-between gap-4 border-b border-line border-l-[3px] border-l-primary bg-surface-muted px-4 py-3 md:px-6">
        <Heading className="text-lg font-semibold text-heading">{title}</Heading>
        {titleAr && (
          <span aria-hidden className="shrink-0 text-base text-accent-text">
            <span lang="ar" dir="rtl" className="arabic">
              {titleAr}
            </span>
          </span>
        )}
      </div>
      <div className="flex flex-col gap-6 p-4 md:p-6">{children}</div>
    </section>
  )
}
