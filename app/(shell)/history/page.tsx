"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Download, Search, Archive, Eye } from "lucide-react";
import { useData } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import { useUserName } from "@/lib/auth";
import { PageHeader, EmptyState } from "@/components/ui";
import { computeTotals } from "@/lib/totals";
import { orderProfit } from "@/lib/analytics";
import { currency, dateStr, clock } from "@/lib/format";
import { downloadCSV } from "@/lib/export";
import type { Order } from "@/lib/types";

export default function HistoryPage() {
  const mounted = useMounted();
  const { orders, food } = useData();
  const userName = useUserName();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const months = useMemo(() => {
    const map = new Map<string, Order[]>();
    for (const o of orders.filter((o) => o.status === "completed")) {
      const key = new Date(o.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
      map.set(key, [...(map.get(key) ?? []), o]);
    }
    return [...map.entries()]
      .map(([label, list]) => {
        let revenue = 0, profit = 0, gst = 0;
        for (const o of list) {
          const t = computeTotals(o);
          revenue += t.grandTotal;
          gst += t.gst;
          profit += orderProfit(o, food);
        }
        return { label, list, revenue, profit, gst };
      })
      .filter((m) => m.label.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => b.list[0].createdAt - a.list[0].createdAt);
  }, [orders, food, query]);

  if (!mounted) return null;

  const exportMonth = (label: string, list: Order[]) => {
    const rows: (string | number)[][] = [
      ["Order", "Date", "Time", "Type", "Employee", "Revenue", "Profit", "GST"],
      ...list.map((o) => {
        const t = computeTotals(o);
        return [o.number, dateStr(o.createdAt), clock(o.createdAt), o.type, userName(o.employeeId), t.grandTotal.toFixed(2), orderProfit(o, food).toFixed(2), t.gst.toFixed(2)];
      }),
    ];
    downloadCSV(`history-${label.replace(/\s/g, "-")}`, rows);
  };

  return (
    <div>
      <PageHeader
        title="History"
        subtitle="Archived monthly reports — auto-generated on the 1st of each month"
      />

      <div className="mb-4 flex items-center gap-2 rounded-xl border border-border bg-elevated px-3 max-w-sm">
        <Search size={16} className="text-muted" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by month / year…" className="flex-1 bg-transparent py-2.5 text-sm outline-none" />
      </div>

      {months.length === 0 ? (
        <EmptyState icon="🗄️" title="No archived history yet" hint="Completed orders are grouped here by month." />
      ) : (
        <div className="space-y-3">
          {months.map((m) => (
            <motion.div key={m.label} layout className="card overflow-hidden">
              <div className="flex flex-wrap items-center gap-3 p-5">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand"><Archive size={20} /></span>
                <div className="flex-1">
                  <p className="font-display text-lg font-bold">{m.label}</p>
                  <p className="text-xs text-muted">{m.list.length} orders archived</p>
                </div>
                <div className="flex gap-5 text-sm">
                  <Stat label="Revenue" value={currency(m.revenue)} />
                  <Stat label="Profit" value={currency(m.profit)} />
                  <Stat label="GST" value={currency(m.gst)} />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setOpen(open === m.label ? null : m.label)} className="btn-ghost"><Eye size={15} /> View</button>
                  <button onClick={() => exportMonth(m.label, m.list)} className="btn-brand"><Download size={15} /> Excel</button>
                </div>
              </div>
              {open === m.label && (
                <div className="max-h-80 overflow-y-auto border-t border-border">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-elevated text-left text-xs uppercase text-muted">
                      <tr>
                        <th className="px-5 py-2">Order</th>
                        <th className="px-5 py-2">Date</th>
                        <th className="px-5 py-2">Type</th>
                        <th className="px-5 py-2">Employee</th>
                        <th className="px-5 py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {m.list.map((o) => (
                        <tr key={o.id}>
                          <td className="px-5 py-2">#{o.number}</td>
                          <td className="px-5 py-2 text-muted">{dateStr(o.createdAt)} {clock(o.createdAt)}</td>
                          <td className="px-5 py-2 capitalize">{o.type}</td>
                          <td className="px-5 py-2">{userName(o.employeeId)}</td>
                          <td className="px-5 py-2 text-right font-semibold text-brand">{currency(computeTotals(o).grandTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-right">
      <p className="text-[11px] text-muted">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
