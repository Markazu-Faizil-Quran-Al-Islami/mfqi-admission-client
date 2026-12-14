"use client";

// Loads the charts after the page (next/dynamic, browser only): the numbers above them are
// server-rendered, Recharts arrives in its own chunk, and a skeleton of the same shape holds the
// space so nothing moves (DESIGN.md §10, docs/00 §2).
import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";

import type { ChartData, ChartWords } from "./charts";

const Charts = dynamic(() => import("./charts"), {
  ssr: false,
  loading: () => (
    <div className="grid gap-4 lg:grid-cols-2">
      <Skeleton className="h-80 lg:col-span-2" />
      <Skeleton className="h-96" />
      <Skeleton className="h-96" />
      <Skeleton className="h-44 lg:col-span-2" />
    </div>
  ),
});

export function ChartsIsland({ data, words, label }: { data: ChartData; words: ChartWords; label: string }) {
  return (
    <section aria-label={label}>
      <Charts data={data} words={words} />
    </section>
  );
}
