// The frame of the sign-in screens: the dark band with the rings behind the card (DESIGN.md §8,
// "behind the admin sign-in card"), the logo and the madrasa's name, then the card.
import { Logo } from "@/components/brand/logo";
import { Rings } from "@/components/decor/rings";
import { site } from "@/lib/content";

export function AuthFrame({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center overflow-hidden bg-band px-4 py-10">
      <div className="relative w-full max-w-md">
        <div aria-hidden className="pointer-events-none absolute -inset-24 hidden md:block">
          <Rings />
        </div>
        <div className="relative flex flex-col gap-6 rounded-lg bg-surface p-6 shadow-raised md:p-8">
          <div className="flex items-center gap-3">
            <Logo alt="" sizes="48px" preload className="size-12" />
            <p className="text-md leading-snug font-semibold text-heading">{site.institution.name_bn}</p>
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold text-heading">{title}</h1>
            {intro && <p className="text-md text-muted">{intro}</p>}
          </div>
          {children}
        </div>
      </div>
    </main>
  );
}
