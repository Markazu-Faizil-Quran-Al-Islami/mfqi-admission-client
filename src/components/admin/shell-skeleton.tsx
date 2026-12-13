// The shape of the admin while the session is read: the sidebar band, the top bar, a few blocks.
import { Skeleton } from "@/components/ui/skeleton";

export function ShellSkeleton() {
  return (
    <div className="min-h-dvh bg-page lg:grid lg:grid-cols-[264px_1fr]">
      <div className="hidden bg-band lg:block" />
      <div className="flex flex-col">
        <div className="h-16 border-b border-line bg-surface" />
        <div className="mx-auto flex w-full max-w-admin flex-col gap-4 px-4 py-6 md:px-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
