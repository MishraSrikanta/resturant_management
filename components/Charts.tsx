"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const CHART_COLORS = [
  "#C75930",
  "#107A57",
  "#2563EB",
  "#9333EA",
  "#D97706",
  "#0891B2",
  "#DB2777",
  "#65A30D",
  "#E11D48",
  "#7C3AED",
];

function ChartTip({ active, payload, label, prefix = "" }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2 text-xs shadow-soft">
      {label && <p className="mb-1 font-semibold">{label}</p>}
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color || p.fill }}>
          {p.name}: <b>{prefix}{Number(p.value).toLocaleString("en-IN")}</b>
        </p>
      ))}
    </div>
  );
}

export function SalesAreaChart({ data }: { data: { label: string; sales: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C75930" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#C75930" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "rgb(var(--muted))" }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "rgb(var(--muted))" }} tickLine={false} axisLine={false} width={48} />
        <Tooltip content={<ChartTip prefix="₹" />} />
        <Area
          type="monotone"
          dataKey="sales"
          name="Sales"
          stroke="#C75930"
          strokeWidth={2.5}
          fill="url(#salesFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function CategoryBarChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <XAxis dataKey="name" tick={{ fontSize: 10, fill: "rgb(var(--muted))" }} tickLine={false} axisLine={false} interval={0} angle={-20} textAnchor="end" height={56} />
        <YAxis tick={{ fontSize: 11, fill: "rgb(var(--muted))" }} tickLine={false} axisLine={false} width={48} />
        <Tooltip cursor={{ fill: "rgb(var(--elevated))" }} content={<ChartTip prefix="₹" />} />
        <Bar dataKey="value" name="Sales" radius={[6, 6, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Tooltip content={<ChartTip prefix="₹" />} />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={56}
          outerRadius={92}
          paddingAngle={3}
          stroke="none"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
}

export function HBarChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 46)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: "rgb(var(--fg))" }} tickLine={false} axisLine={false} width={92} />
        <Tooltip cursor={{ fill: "rgb(var(--elevated))" }} content={<ChartTip prefix="₹" />} />
        <Bar dataKey="value" name="Sales" radius={[0, 6, 6, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
