"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X } from "lucide-react";
import { useData } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import { useCurrentUser } from "@/lib/auth";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";
import { computeTotals } from "@/lib/totals";
import { currency, clock, timeAgo } from "@/lib/format";
import type { RestaurantTable, TableStatus } from "@/lib/types";

const TABLE_COLORS: Record<TableStatus, string> = {
  available: "var(--success)",
  occupied: "var(--brand)",
  reserved: "var(--warning)",
  cleaning: "var(--info)",
};

type Tab = "dine-in" | "takeaway" | "active";

export default function OrdersPage() {
  const mounted = useMounted();
  const [tab, setTab] = useState<Tab>("dine-in");
  if (!mounted) return null;

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle="Dine-in tables, takeaway tokens & live order board"
      />
      <div className="mb-5 flex flex-wrap gap-2">
        {([
          ["dine-in", "🪑 Dine-in"],
          ["takeaway", "🥡 Takeaway"],
          ["active", "📋 Active Orders"],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`chip border px-4 py-2 transition ${
              tab === k ? "border-brand bg-brand text-white" : "border-border bg-elevated text-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "dine-in" && <DineIn />}
      {tab === "takeaway" && <Takeaway />}
      {tab === "active" && <ActiveBoard />}
    </div>
  );
}

function DineIn() {
  const router = useRouter();
  const { tables, orders, createOrder, setTableStatus } = useData();
  const user = useCurrentUser();

  const zones = [...new Set(tables.map((t) => t.zone))];

  const openTable = (t: RestaurantTable) => {
    const existing = orders.find(
      (o) => o.tableId === t.id && o.status !== "completed"
    );
    if (existing) {
      router.push(`/orders/${existing.id}`);
    } else if (t.status === "available" || t.status === "reserved") {
      const id = createOrder({ type: "dine-in", tableId: t.id, employeeId: user!.id });
      router.push(`/orders/${id}`);
    } else if (t.status === "cleaning") {
      setTableStatus(t.id, "available");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 text-xs">
        {(Object.keys(TABLE_COLORS) as TableStatus[]).map((s) => (
          <span key={s} className="flex items-center gap-1.5 capitalize">
            <span className="h-3 w-3 rounded-full" style={{ background: `rgb(${TABLE_COLORS[s]})` }} />
            {s}
          </span>
        ))}
      </div>

      {zones.map((zone) => (
        <div key={zone}>
          <h3 className="mb-3 font-semibold text-muted">{zone}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {tables
              .filter((t) => t.zone === zone)
              .map((t) => {
                const order = orders.find((o) => o.tableId === t.id && o.status !== "completed");
                return (
                  <motion.button
                    key={t.id}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => openTable(t)}
                    className="card relative overflow-hidden p-4 text-left"
                    style={{ borderColor: `rgb(${TABLE_COLORS[t.status]} / 0.5)` }}
                  >
                    <span
                      className="absolute right-0 top-0 h-full w-1"
                      style={{ background: `rgb(${TABLE_COLORS[t.status]})` }}
                    />
                    <div className="font-display text-xl font-bold">{t.name}</div>
                    <div className="text-xs text-muted">{t.seats} seats</div>
                    <div className="mt-2 text-xs font-semibold capitalize" style={{ color: `rgb(${TABLE_COLORS[t.status]})` }}>
                      {t.status}
                    </div>
                    {order && (
                      <div className="mt-1 text-xs text-muted">
                        #{order.number} · {currency(computeTotals(order).grandTotal)}
                      </div>
                    )}
                  </motion.button>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}

function Takeaway() {
  const router = useRouter();
  const { orders, createOrder } = useData();
  const user = useCurrentUser();
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const active = orders.filter((o) => o.type === "takeaway" && o.status !== "completed");

  const create = () => {
    const id = createOrder({
      type: "takeaway",
      employeeId: user!.id,
      customerName: name || undefined,
      customerPhone: phone || undefined,
    });
    setModal(false);
    setName("");
    setPhone("");
    router.push(`/orders/${id}`);
  };

  return (
    <div>
      <button onClick={() => setModal(true)} className="btn-brand mb-5">
        <Plus size={16} /> New Takeaway Token
      </button>

      {active.length === 0 ? (
        <EmptyState icon="🥡" title="No active takeaway orders" hint="Generate a token to start." />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {active.map((o) => (
            <motion.button
              key={o.id}
              layout
              whileHover={{ y: -3 }}
              onClick={() => router.push(`/orders/${o.id}`)}
              className="card p-4 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-gradient font-display text-xl font-bold text-white">
                  #{o.token}
                </span>
                <StatusBadge status={o.status} />
              </div>
              <div className="mt-3 font-semibold">{o.customerName || "Walk-in"}</div>
              {o.customerPhone && <div className="text-xs text-muted">{o.customerPhone}</div>}
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted">{o.items.length} items · {clock(o.createdAt)}</span>
                <span className="font-semibold text-brand">{currency(computeTotals(o).grandTotal)}</span>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModal(false)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-surface p-6 shadow-soft"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">New Takeaway</h2>
                <button onClick={() => setModal(false)} className="btn-ghost !px-2"><X size={18} /></button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="label">Customer Name (optional)</label>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="label">Phone (optional)</label>
                  <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
              <button onClick={create} className="btn-brand mt-5 w-full">Generate Token</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ActiveBoard() {
  const router = useRouter();
  const { orders, tables } = useData();
  const active = orders.filter((o) => o.status !== "completed");
  const tableName = (id?: string) => tables.find((t) => t.id === id)?.name;

  if (!active.length)
    return <EmptyState icon="🎉" title="No active orders" hint="All caught up!" />;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {active.map((o) => (
        <motion.button
          key={o.id}
          layout
          whileHover={{ y: -3 }}
          onClick={() => router.push(`/orders/${o.id}`)}
          className="card p-4 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="font-display font-bold">#{o.number}</span>
            <StatusBadge status={o.status} />
          </div>
          <div className="mt-2 text-sm">
            {o.type === "dine-in" ? `🪑 Table ${tableName(o.tableId)}` : `🥡 Token #${o.token}`}
          </div>
          <div className="mt-1 flex items-center justify-between text-sm text-muted">
            <span>{o.items.length} items · {timeAgo(o.createdAt)}</span>
            <span className="font-semibold text-brand">{currency(computeTotals(o).grandTotal)}</span>
          </div>
        </motion.button>
      ))}
    </div>
  );
}
