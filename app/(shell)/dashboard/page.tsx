"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useData } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import { useUserName } from "@/lib/auth";
import {
  dashboardStats,
  dailySalesSeries,
  categorySalesSeries,
  paymentSeries,
  employeeSeries,
} from "@/lib/analytics";
import { StatCard } from "@/components/StatCard";
import {
  SalesAreaChart,
  CategoryBarChart,
  DonutChart,
  HBarChart,
  CHART_COLORS,
} from "@/components/Charts";
import { PageHeader } from "@/components/ui";
import { currency, shortCurrency } from "@/lib/format";

export default function DashboardPage() {
  const mounted = useMounted();
  const { orders, food } = useData();
  const userName = useUserName();

  const stats = useMemo(() => dashboardStats(orders, food), [orders, food]);
  const daily = useMemo(() => dailySalesSeries(orders), [orders]);
  const category = useMemo(() => categorySalesSeries(orders, food), [orders, food]);
  const payments = useMemo(() => paymentSeries(orders), [orders]);
  const employees = useMemo(() => employeeSeries(orders, userName), [orders, userName]);

  if (!mounted) return null;

  const cards = [
    { label: "Today's Sales", value: currency(stats.todaySales), icon: "💰", accent: "var(--brand)" },
    { label: "Monthly Sales", value: shortCurrency(stats.monthSales), icon: "📈", accent: "var(--accent)" },
    { label: "Total Orders", value: String(stats.totalOrders), icon: "🧾", accent: "var(--info)" },
    { label: "Avg Order Value", value: currency(stats.avgOrderValue), icon: "🎯", accent: "var(--warning)" },
    { label: "Pending Orders", value: String(stats.pending), icon: "⏳", accent: "var(--muted)" },
    { label: "In Progress", value: String(stats.inProgress), icon: "🔥", accent: "var(--warning)" },
    { label: "Serving", value: String(stats.serving), icon: "🍽️", accent: "var(--info)" },
    { label: "Payment Pending", value: String(stats.paymentPending), icon: "💳", accent: "var(--danger)" },
    { label: "Completed", value: String(stats.completed), icon: "✅", accent: "var(--success)" },
    { label: "Dine-in (active)", value: String(stats.dineIn), icon: "🪑", accent: "var(--brand)" },
    { label: "Takeaway (active)", value: String(stats.takeaway), icon: "🥡", accent: "var(--accent)" },
    { label: "Peak Order Hour", value: stats.peakHour, icon: "⏰", accent: "var(--info)" },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Live overview of today's performance"
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
        {cards.map((c, i) => (
          <StatCard key={c.label} index={i} {...c} />
        ))}
      </div>

      {/* Highlights */}
      <div className="mt-4 grid gap-3 sm:gap-4 md:grid-cols-2">
        <HighlightCard
          icon="🏆"
          title="Top Selling Food"
          main={stats.topSelling?.name ?? "—"}
          sub={stats.topSelling ? `${stats.topSelling.qty} sold` : ""}
          accent="var(--brand)"
        />
        <HighlightCard
          icon="💎"
          title="Most Profitable Item"
          main={stats.mostProfitable?.name ?? "—"}
          sub={stats.mostProfitable ? `${currency(stats.mostProfitable.profit)} profit` : ""}
          accent="var(--accent)"
        />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <ChartCard title="Daily Sales" subtitle="Last 14 days" className="lg:col-span-2">
          <SalesAreaChart data={daily} />
        </ChartCard>
        <ChartCard title="Payment Methods" subtitle="Revenue split">
          <DonutChart data={payments} />
          <Legend data={payments} prefix="₹" />
        </ChartCard>
        <ChartCard title="Category-wise Sales" className="lg:col-span-2">
          <CategoryBarChart data={category} />
        </ChartCard>
        <ChartCard title="Employee Performance" subtitle="Revenue handled">
          <HBarChart data={employees} />
        </ChartCard>
      </div>
    </div>
  );
}

function HighlightCard({
  icon,
  title,
  main,
  sub,
  accent,
}: {
  icon: string;
  title: string;
  main: string;
  sub: string;
  accent: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card flex items-center gap-4 p-5"
    >
      <span
        className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl"
        style={{ background: `rgb(${accent} / 0.15)` }}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
        <p className="truncate font-display text-xl font-bold">{main}</p>
        <p className="text-sm text-muted">{sub}</p>
      </div>
    </motion.div>
  );
}

function ChartCard({
  title,
  subtitle,
  className = "",
  children,
}: {
  title: string;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`card p-5 ${className}`}
    >
      <div className="mb-3">
        <h3 className="font-semibold">{title}</h3>
        {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
      </div>
      {children}
    </motion.div>
  );
}

function Legend({ data, prefix = "" }: { data: { name: string; value: number }[]; prefix?: string }) {
  return (
    <div className="mt-3 space-y-1.5">
      {data.map((d, i) => (
        <div key={d.name} className="flex items-center gap-2 text-sm">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
          />
          <span className="flex-1 text-muted">{d.name}</span>
          <span className="font-semibold">{prefix}{d.value.toLocaleString("en-IN")}</span>
        </div>
      ))}
    </div>
  );
}
