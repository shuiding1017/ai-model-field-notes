import { useEffect, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ComputePoint, YearBucket } from "@/lib/models";

function yearTick(value: string): string {
  if (value === "–2011") return value;
  const year = Number(value);
  if (!Number.isFinite(year)) return value;
  return year % 2 === 0 ? value : "";
}

const tooltipStyle = {
  background: "var(--color-paper)",
  border: "1px solid var(--color-line)",
  borderRadius: 2,
  fontSize: 12,
  color: "var(--color-ink)",
};

function Frame({ children, tall }: { children: ReactNode; tall?: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);
  return (
    <div className={tall ? "h-80 w-full" : "h-64 w-full"}>
      {ready ? (
        children
      ) : (
        <div className="h-full w-full bg-fill" aria-hidden="true" />
      )}
    </div>
  );
}

export function YearCountChart({ data }: { data: YearBucket[] }) {
  return (
    <Frame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-line)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            axisLine={{ stroke: "var(--color-line)" }}
            tickLine={false}
            interval={0}
            tickFormatter={yearTick}
          />
          <YAxis
            allowDecimals={false}
            width={32}
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--color-accent-soft)" }} />
          <Bar dataKey="count" name="Rows" fill="var(--color-accent)" maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  );
}

export function ComputeChart({ points }: { points: ComputePoint[] }) {
  return (
    <Frame tall>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-line)" />
          <XAxis
            dataKey="year"
            type="number"
            name="Year"
            domain={["dataMin", "dataMax"]}
            allowDecimals={false}
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            axisLine={{ stroke: "var(--color-line)" }}
            tickLine={false}
          />
          <YAxis
            dataKey="log"
            type="number"
            name="log10 FLOP"
            width={48}
            tickFormatter={(value: number) => `10^${value}`}
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            cursor={{ stroke: "var(--color-line)" }}
            formatter={(value, name) => {
              if (name === "log10 FLOP" && typeof value === "number") {
                return [`10^${value.toFixed(1)}`, "Training compute"];
              }
              return [value, name];
            }}
            labelFormatter={(_label, payload) => {
              const point = payload?.[0]?.payload as ComputePoint | undefined;
              return point ? point.name : "";
            }}
          />
          <Scatter data={points} fill="var(--color-accent)" fillOpacity={0.75} />
        </ScatterChart>
      </ResponsiveContainer>
    </Frame>
  );
}

const ACCESS_SERIES = [
  { key: "open", label: "Open weights", color: "var(--color-accent)" },
  { key: "limited", label: "Open, limited", color: "var(--color-ochre)" },
  { key: "hosted", label: "API or hosted", color: "var(--color-ink)" },
  { key: "unreleased", label: "Unreleased", color: "var(--color-clay)" },
  { key: "unknown", label: "Not recorded", color: "var(--color-line)" },
] as const;

export function AccessLegend() {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
      {ACCESS_SERIES.map((item) => (
        <li key={item.key} className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5" style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export function AccessChart({ data }: { data: YearBucket[] }) {
  return (
    <Frame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-line)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            axisLine={{ stroke: "var(--color-line)" }}
            tickLine={false}
            interval={0}
            tickFormatter={yearTick}
          />
          <YAxis
            allowDecimals={false}
            width={32}
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--color-accent-soft)" }} />
          {ACCESS_SERIES.map((item) => (
            <Bar
              key={item.key}
              dataKey={item.key}
              name={item.label}
              stackId="access"
              fill={item.color}
              maxBarSize={28}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  );
}

export function CountryChart({ data }: { data: { name: string; count: number }[] }) {
  return (
    <Frame tall>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 8, left: 8, bottom: 0 }}
        >
          <CartesianGrid stroke="var(--color-line)" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            axisLine={{ stroke: "var(--color-line)" }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={108}
            tick={{ fill: "var(--color-ink)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--color-accent-soft)" }} />
          <Bar dataKey="count" name="Rows" fill="var(--color-accent)" maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  );
}
