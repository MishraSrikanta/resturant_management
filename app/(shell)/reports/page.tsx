"use client";

import { useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { useData } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import { useUserName } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { CategoryBarChart, HBarChart } from "@/components/Charts";
import {
  orderRevenue,
  orderProfit,
  categorySalesSeries,
  employeeSeries,
  paymentSeries,
} from "@/lib/analytics";
import { computeTotals } from "@/lib/totals";
import { currency } from "@/lib/format";
import { downloadCSV } from "@/lib/export";

type Range = "today" | "7d" | "30d" | "all";
const DAY = 86400000;

export default function ReportsPage() {
  const mounted = useMounted();
  const { orders, food } = useData();
  const userName = useUserName();
  const [range, setRange] = useState<Range>("30d");

  const now = Date.now();
  const from =
    range === "today"
      ? new Date(now).setHours(0, 0, 0, 0)
      : range === "7d"
      ? now - 7 * DAY
      : range === "30d"
      ? now - 30 * DAY
      : 0;

  const completed = useMemo(
    () => orders.filter((o) => o.status === "completed" && o.createdAt >= from),
    [orders, from]
  );

  const summary = useMemo(() => {
    let revenue = 0, profit = 0, gst = 0, discount = 0, dineIn = 0, takeaway = 0;
    for (const o of completed) {
      const t = computeTotals(o);
      revenue += t.grandTotal;
      gst += t.gst;
      discount += t.discount;
      profit += orderProfit(o, food);
      if (o.type === "dine-in") dineIn += t.grandTotal;
      else takeaway += t.grandTotal;
    }
    return { revenue, profit, gst, discount, dineIn, takeaway, count: completed.length };
  }, [completed, food]);

  const category = useMemo(() => categorySalesSeries(completed, food), [completed, food]);
  const employees = useMemo(() => employeeSeries(completed, userName), [completed, userName]);
  const payments = useMemo(() => paymentSeries(completed), [completed]);

  if (!mounted) return null;

  const exportCSV = () => {
    const rows: (string | number)[][] = [
      ["Order", "Date", "Type", "Employee", "Items", "Revenue", "Profit", "GST", "Discount"],
      ...completed.map((o) => {
        const t = computeTotals(o);
        return [
          o.number,
          new Date(o.createdAt).toLocaleString("en-IN"),
          o.type,
          userName(o.employeeId),
          o.items.reduce((s, i) => s + i.qty, 0),
          t.grandTotal.toFixed(2),
          orderProfit(o, food).toFixed(2),
          t.gst.toFixed(2),
          t.discount.toFixed(2),
        ];
      }),
    ];
    downloadCSV(`report-${range}`, rows);
  };

  const cards = [
    { label: "Revenue", value: currency(summary.revenue), accent: "var(--brand)" },
    { label: "Profit", value: currency(summary.profit), accent: "var(--accent)" },
    { label: "GST Collected", value: currency(summary.gst), accent: "var(--info)" },
    { label: "Discounts Given", value: currency(summary.discount), accent: "var(--warning)" },
    { label: "Dine-in Sales", value: currency(summary.dineIn), accent: "var(--brand)" },
    { label: "Takeaway Sales", value: currency(summary.takeaway), accent: "var(--accent)" },
    { label: "Orders", value: String(summary.count), accent: "var(--info)" },
    { label: "Avg / Order", value: currency(summary.count ? summary.revenue / summary.count : 0), accent: "var(--success)" },
  ];

  return (
    <div id="print-area">
      <PageHeader
        title="Reports"
        subtitle="Sales, profit, GST & performance"
        actions={
          <div className="no-print flex gap-2">
            <select value={range} onChange={(e) => setRange(e.target.value as Range)} className="input !w-auto">
              <option value="today">Today</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="all">All time</option>
            </select>
            <button onClick={exportCSV} className="btn-ghost"><Download size={16} /> Excel/CSV</button>
            <button onClick={() => window.print()} className="btn-ghost"><Printer size={16} /> PDF</button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-4">
            <p className="text-xs font-medium text-muted">{c.label}</p>
            <p className="mt-1 font-display text-xl font-bold" style={{ color: `rgb(${c.accent})` }}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-3 font-semibold">Category-wise Sales</h3>
          <CategoryBarChart data={category} />
        </div>
        <div className="card p-5">
          <h3 className="mb-3 font-semibold">Employee Performance</h3>
          <HBarChart data={employees} />
        </div>
        <div className="card p-5 lg:col-span-2">
          <h3 className="mb-3 font-semibold">Payment Methods</h3>
          <HBarChart data={payments} />
        </div>
      </div>
    </div>
  );
}
