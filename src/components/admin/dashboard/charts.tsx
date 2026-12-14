"use client";

// The dashboard's five charts (docs/02 → "Dashboard"; DESIGN.md §10), loaded with next/dynamic
// so Recharts never reaches the rest of the admin. Colours by meaning from the series tokens, one
// axis, Bengali digits, a title, a tooltip, a legend when there are two or more series, and a
// "টেবিল আকারে দেখুন" toggle with the same numbers. Text wears text tokens, never a series colour.
import { TableIcon, BarChart3Icon } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";

import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { toBn } from "@/lib/digits";

export type ChartData = {
  weekly: { week: string; label: string; full: string; count: number }[];
  departments: { name: string; examined: number; passed: number; failed: number; absent: number }[];
  statuses: { key: string; label: string; count: number }[];
  divisions: { name: string; count: number }[];
  funnel: { key: string; label: string; count: number }[];
};

export type ChartWords = {
  table_view: string;
  chart_view: string;
  weekly_title: string;
  weekly_all: string;
  weekly_recent: string;
  department_title: string;
  status_chart_title: string;
  division_title: string;
  funnel_title: string;
  series: Record<"applications" | "examined" | "passed" | "failed" | "absent", string>;
  columns: Record<"week" | "count" | "department" | "division" | "status" | "step" | "share" | "percent", string>;
  empty: string;
};

/** DESIGN.md §10: each status keeps its colour; the stack and legend keep the table's order. */
const STATUS_ORDER = ["absent", "passed", "exam_scheduled", "failed", "admitted", "pending", "cancelled"] as const;
const STATUS_COLOR: Record<string, string> = {
  absent: "var(--series-absent)",
  passed: "var(--series-passed)",
  exam_scheduled: "var(--series-exam-scheduled)",
  failed: "var(--series-failed)",
  admitted: "var(--series-admitted)",
  pending: "var(--series-pending)",
  cancelled: "var(--series-cancelled)",
};

const bn = (v: unknown) => (typeof v === "number" ? toBn(v) : String(v ?? ""));
const percent = (n: number, of: number) => (of ? toBn(Math.round((n / of) * 100)) : "০");
const AXIS = { tickLine: false, axisLine: false, tick: { fontSize: 13 } } as const;

/** A category name on two lines (Bengali department names are long; never a slanted label). */
function WrapTick({ x, y, payload }: { x?: number | string; y?: number | string; payload?: { value?: unknown } }) {
  const words = String(payload?.value ?? "").split(" ");
  const half = Math.ceil(words.length / 2);
  const lines = words.length > 1 ? [words.slice(0, half).join(" "), words.slice(half).join(" ")] : words;
  return (
    <text x={Number(x)} y={Number(y)} textAnchor="middle" fontSize={13} className="fill-muted">
      {lines.map((l, i) => (
        <tspan key={i} x={Number(x)} dy={i ? 16 : 14}>
          {l}
        </tspan>
      ))}
    </text>
  );
}

function Card({ title, words, table, children, extra }: { title: string; words: ChartWords; table: React.ReactNode; children: React.ReactNode; extra?: React.ReactNode }) {
  const [asTable, setAsTable] = useState(false);
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-lg bg-surface p-4 ring-1 ring-line md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-heading">{title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {extra}
          {/* Five charts, five toggles: each is named after its chart (the visible words first). */}
          <Button variant="ghost" size="sm" aria-label={`${asTable ? words.chart_view : words.table_view}: ${title}`} onClick={() => setAsTable((v) => !v)}>
            {asTable ? <BarChart3Icon aria-hidden /> : <TableIcon aria-hidden />}
            {asTable ? words.chart_view : words.table_view}
          </Button>
        </div>
      </div>
      {asTable ? <div className="overflow-x-auto">{table}</div> : children}
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="w-full text-md">
      <thead className="text-sm font-semibold text-heading">
        <tr className="border-b border-line">
          {head.map((h, i) => (
            <th key={h} scope="col" className={i ? "px-2 py-2 text-end" : "px-2 py-2 text-start"}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, k) => (
          <tr key={k} className="border-b border-line last:border-0">
            {r.map((c, i) =>
              i ? (
                <td key={i} className="px-2 py-2 text-end text-body tabular-nums">{bn(c)}</td>
              ) : (
                <th key={i} scope="row" className="px-2 py-2 text-start font-normal text-body">{c}</th>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-body">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

function Weekly({ data, words }: { data: ChartData["weekly"]; words: ChartWords }) {
  const [all, setAll] = useState(false);
  const shown = all ? data : data.slice(-12);
  const config = { count: { label: words.series.applications, color: "var(--series-total)" } } satisfies ChartConfig;
  return (
    <Card
      title={words.weekly_title}
      words={words}
      extra={
        data.length > 12 && (
          <Button variant="ghost" size="sm" onClick={() => setAll((v) => !v)}>
            {all ? words.weekly_recent : words.weekly_all}
          </Button>
        )
      }
      table={<Table head={[words.columns.week, words.columns.count]} rows={shown.map((w) => [w.full, w.count])} />}
    >
      <ChartContainer config={config} className="aspect-auto h-64 w-full">
        <BarChart data={shown} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap={2}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" {...AXIS} minTickGap={16} />
          <YAxis {...AXIS} allowDecimals={false} width={36} tickFormatter={bn} />
          <ChartTooltip content={<ChartTooltipContent labelFormatter={(_, p) => p?.[0]?.payload?.full} />} />
          <Bar isAnimationActive={false} dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </Card>
  );
}

function Departments({ data, words }: { data: ChartData["departments"]; words: ChartWords }) {
  // "Exam taken" has no colour of its own in §10: it wears the total's (D7).
  const config = {
    examined: { label: words.series.examined, color: "var(--series-total)" },
    absent: { label: words.series.absent, color: "var(--series-absent)" },
    passed: { label: words.series.passed, color: "var(--series-passed)" },
    failed: { label: words.series.failed, color: "var(--series-failed)" },
  } satisfies ChartConfig;
  const keys = ["examined", "absent", "passed", "failed"] as const;
  return (
    <Card
      title={words.department_title}
      words={words}
      table={<Table head={[words.columns.department, ...keys.map((k) => words.series[k])]} rows={data.map((d) => [d.name, ...keys.map((k) => d[k])])} />}
    >
      <Legend items={keys.map((k) => ({ label: words.series[k], color: config[k].color }))} />
      <ChartContainer config={config} className="aspect-auto h-72 w-full">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={2}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} height={44} tick={<WrapTick />} />
          <YAxis {...AXIS} allowDecimals={false} width={36} tickFormatter={bn} />
          <ChartTooltip content={<ChartTooltipContent />} />
          {keys.map((k) => (
            <Bar isAnimationActive={false} key={k} dataKey={k} fill={`var(--color-${k})`} radius={[4, 4, 0, 0]} />
          ))}
        </BarChart>
      </ChartContainer>
    </Card>
  );
}

function Statuses({ data, words }: { data: ChartData["statuses"]; words: ChartWords }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  const ordered = STATUS_ORDER.map((k) => data.find((d) => d.key === k)).filter((d): d is ChartData["statuses"][number] => !!d);
  const row = Object.fromEntries([["name", ""], ...ordered.map((d) => [d.key, d.count])]);
  const config = Object.fromEntries(ordered.map((d) => [d.key, { label: d.label, color: STATUS_COLOR[d.key] }])) satisfies ChartConfig;
  return (
    <Card
      title={words.status_chart_title}
      words={words}
      table={<Table head={[words.columns.status, words.columns.count, words.columns.percent]} rows={ordered.map((d) => [d.label, d.count, `${percent(d.count, total)}%`])} />}
    >
      <Legend items={ordered.map((d) => ({ label: `${d.label} (${toBn(d.count)})`, color: STATUS_COLOR[d.key] }))} />
      <ChartContainer config={config} className="aspect-auto h-20 w-full">
        <BarChart data={[row]} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }} stackOffset="expand">
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" hide />
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
          {ordered.map((d) => (
            <Bar isAnimationActive={false} key={d.key} dataKey={d.key} stackId="s" fill={`var(--color-${d.key})`} stroke="var(--bg-surface)" strokeWidth={2} />
          ))}
        </BarChart>
      </ChartContainer>
    </Card>
  );
}

function Horizontal({ title, data, head, words, share }: { title: string; data: { label: string; count: number }[]; head: string; words: ChartWords; share?: boolean }) {
  const first = data[0]?.count ?? 0;
  const config = { count: { label: words.columns.count, color: "var(--series-total)" } } satisfies ChartConfig;
  const shown = data.map((d) => ({ ...d, tag: share ? `${toBn(d.count)} · ${percent(d.count, first)}%` : toBn(d.count) }));
  return (
    <Card
      title={title}
      words={words}
      table={
        <Table
          head={share ? [head, words.columns.count, words.columns.share] : [head, words.columns.count]}
          rows={data.map((d) => (share ? [d.label, d.count, `${percent(d.count, first)}%`] : [d.label, d.count]))}
        />
      }
    >
      <ChartContainer config={config} className="aspect-auto w-full" style={{ height: Math.max(96, shown.length * 40 + 16) }}>
        <BarChart data={shown} layout="vertical" margin={{ top: 0, right: 120, left: 0, bottom: 0 }} barCategoryGap={6}>
          <XAxis type="number" dataKey="count" hide allowDecimals={false} domain={[0, "dataMax"]} />
          <YAxis type="category" dataKey="label" {...AXIS} width={112} interval={0} />
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
          <Bar isAnimationActive={false} dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]}>
            <LabelList dataKey="tag" position="right" className="fill-heading" fontSize={13} />
          </Bar>
        </BarChart>
      </ChartContainer>
    </Card>
  );
}

export default function DashboardCharts({ data, words }: { data: ChartData; words: ChartWords }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <Weekly data={data.weekly} words={words} />
      </div>
      <Departments data={data.departments} words={words} />
      <Horizontal title={words.funnel_title} data={data.funnel} head={words.columns.step} words={words} share />
      <div className="lg:col-span-2">
        <Statuses data={data.statuses} words={words} />
      </div>
      <div className="lg:col-span-2">
        <Horizontal
          title={words.division_title}
          data={data.divisions.map((d) => ({ label: d.name, count: d.count }))}
          head={words.columns.division}
          words={words}
        />
      </div>
    </div>
  );
}
