"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/*
 * The theme's own colours. Yellow cannot be read as a thin line on paper, so it
 * only ever fills a shape, and that shape has an ink outline.
 */
const INK = "var(--foreground)";
const QUIET = "var(--muted-foreground)";
const MARKER = "var(--marker)";
const SLICES = [MARKER, INK, QUIET, "var(--tint)", "var(--border)"];

const AXIS = {
  stroke: "var(--border)",
  tick: { fill: QUIET, fontSize: 12 },
  tickLine: false,
} as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const shortDate = (iso: string) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;

function ChartTooltip({
  active,
  payload,
  label,
  title = String,
}: {
  active?: boolean;
  payload?: readonly { name?: string | number; value?: unknown }[];
  label?: string | number;
  title?: (label: string) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-foreground bg-card px-3 py-2 text-sm">
      {label === undefined ? null : <p className="eyebrow">{title(String(label))}</p>}
      {payload.map((item) => (
        <p key={String(item.name)} className="flex justify-between gap-4">
          <span>{item.name}</span>
          <span className="font-semibold tabular-nums">{String(item.value)}</span>
        </p>
      ))}
    </div>
  );
}

/** The same numbers for a screen reader, which cannot read the drawing. */
function DataTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: string[];
  rows: (string | number)[][];
}) {
  return (
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {cells.map((cell, index) => (
                <td key={index}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MonthlyChart({
  data,
}: {
  data: { month: number; commits: number; pullRequests: number }[];
}) {
  const animate = !useReducedMotion();
  const rows = data.map((item) => ({ ...item, name: MONTHS[item.month - 1] }));
  const line = {
    type: "monotone",
    strokeWidth: 2.5,
    isAnimationActive: animate,
    animationDuration: 1200,
  } as const;

  return (
    <>
      <ul aria-hidden className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <li className="flex items-center gap-2">
          <span className="w-6 border-t-[2.5px] border-foreground" /> Commits
        </li>
        <li className="flex items-center gap-2">
          <span className="w-6 border-t-[2.5px] border-dashed border-muted-foreground" /> Pull requests
        </li>
      </ul>
      <div aria-hidden className="h-72 sm:h-80">
        <ResponsiveContainer>
          <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: -20 }} accessibilityLayer={false}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="name" {...AXIS} padding={{ left: 8, right: 8 }} />
            <YAxis allowDecimals={false} {...AXIS} axisLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--input)" }} />
            <Line
              {...line}
              dataKey="pullRequests"
              name="Pull requests"
              stroke={QUIET}
              strokeDasharray="6 5"
              dot={{ r: 3, fill: "var(--card)", stroke: QUIET, strokeWidth: 1.5, strokeDasharray: "0" }}
              activeDot={{ r: 5, fill: QUIET, stroke: INK }}
            />
            <Line
              {...line}
              dataKey="commits"
              name="Commits"
              stroke={INK}
              dot={{ r: 4, fill: MARKER, stroke: INK, strokeWidth: 1.5 }}
              activeDot={{ r: 6, fill: MARKER, stroke: INK }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        caption="Commits and pull requests per month"
        head={["Month", "Commits", "Pull requests"]}
        rows={rows.map((row) => [row.name, row.commits, row.pullRequests])}
      />
    </>
  );
}

export function WeeklyChart({ data }: { data: { start: string; contributions: number }[] }) {
  const animate = !useReducedMotion();
  return (
    <>
      <div aria-hidden className="h-60">
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -20 }} accessibilityLayer={false}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="start" tickFormatter={shortDate} minTickGap={36} {...AXIS} />
            <YAxis allowDecimals={false} {...AXIS} axisLine={false} />
            <Tooltip
              content={<ChartTooltip title={(label) => `Week of ${shortDate(label)}`} />}
              cursor={{ stroke: "var(--input)" }}
            />
            <Area
              type="monotone"
              dataKey="contributions"
              name="Contributions"
              stroke={INK}
              strokeWidth={1.75}
              fill={MARKER}
              fillOpacity={0.85}
              activeDot={{ r: 5, fill: MARKER, stroke: INK }}
              isAnimationActive={animate}
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        caption="Contributions per week"
        head={["Week of", "Contributions"]}
        rows={data.map((week) => [shortDate(week.start), week.contributions])}
      />
    </>
  );
}

/** `data` holds the commits per weekday, Sunday first. */
export function WeekdayChart({ data }: { data: number[] }) {
  const animate = !useReducedMotion();
  const most = Math.max(...data);
  const rows = [1, 2, 3, 4, 5, 6, 0].map((day) => ({ name: WEEKDAYS[day], commits: data[day] }));
  const busiest = rows.filter((row) => row.commits === most).map((row) => row.name);

  return (
    <>
      <p className="mb-4 text-sm">
        Most active on <span className="mark font-semibold">{busiest.join(" and ")}</span>, with {most}{" "}
        {most === 1 ? "commit" : "commits"}
        {busiest.length > 1 ? " each" : ""}.
      </p>
      <div aria-hidden className="h-60">
        <ResponsiveContainer>
          <BarChart data={rows} margin={{ top: 8, right: 0, bottom: 0, left: -20 }} accessibilityLayer={false}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="name" tickFormatter={(name: string) => name.slice(0, 3)} interval={0} {...AXIS} />
            <YAxis allowDecimals={false} {...AXIS} axisLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--wash)" }} />
            <Bar
              dataKey="commits"
              name="Commits"
              radius={[4, 4, 0, 0]}
              maxBarSize={44}
              isAnimationActive={animate}
              animationDuration={900}
            >
              {rows.map((row) => (
                <Cell
                  key={row.name}
                  fill={row.commits === most ? MARKER : "var(--border)"}
                  stroke={row.commits === most ? INK : "none"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        caption="Commits per weekday"
        head={["Day", "Commits"]}
        rows={rows.map((row) => [row.name, row.commits])}
      />
    </>
  );
}

interface Slice {
  name: string;
  value: number;
}

/** A ring with its total in the middle, and a legend that carries the numbers. */
export function DonutChart({ data, unit }: { data: Slice[]; unit: string }) {
  const animate = !useReducedMotion();
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col xl:flex-row">
      <div aria-hidden className="relative size-48 shrink-0">
        <ResponsiveContainer>
          <PieChart accessibilityLayer={false}>
            <Tooltip content={<ChartTooltip />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="66%"
              outerRadius="98%"
              startAngle={90}
              endAngle={-270}
              stroke={INK}
              isAnimationActive={animate}
              animationDuration={900}
            >
              {data.map((item, index) => (
                <Cell key={item.name} fill={SLICES[index % SLICES.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-[2.5rem] leading-none font-semibold tracking-[-0.055em] tabular-nums">{total}</span>
          <span className="eyebrow">{unit}</span>
        </div>
      </div>
      <ul className="w-full min-w-0 text-sm">
        {data.map((item, index) => (
          <li key={item.name} className="flex items-center gap-3 border-b border-border py-2 last:border-0">
            <span
              aria-hidden
              className="size-3 shrink-0 border border-foreground"
              style={{ background: SLICES[index % SLICES.length] }}
            />
            <span className="min-w-0 flex-1 truncate">{item.name}</span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">{item.value}</span>
            <span className="w-10 text-right font-semibold tabular-nums">{Math.round((item.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProjectsChart({ byStatus, byType }: { byStatus: Slice[]; byType: Slice[] }) {
  const [view, setView] = useState<"status" | "type">("status");
  return (
    <>
      <div role="group" aria-label="Group projects by" className="mb-5 flex gap-2">
        {(["status", "type"] as const).map((option) => (
          <button
            key={option}
            type="button"
            className="tab"
            aria-pressed={view === option}
            onClick={() => setView(option)}
          >
            {option === "status" ? "Status" : "Type"}
          </button>
        ))}
      </div>
      <DonutChart key={view} data={view === "status" ? byStatus : byType} unit="projects" />
    </>
  );
}
