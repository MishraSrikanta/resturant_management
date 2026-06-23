"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flag, Clock } from "lucide-react";
import { useData } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import { PageHeader, EmptyState } from "@/components/ui";
import { timeAgo } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const COLUMNS: { status: OrderStatus; title: string; color: string }[] = [
  { status: "accepted", title: "Queued", color: "var(--info)" },
  { status: "preparing", title: "Preparing", color: "var(--warning)" },
  { status: "ready", title: "Ready to Serve", color: "var(--success)" },
];

export default function KdsPage() {
  const mounted = useMounted();
  const { orders, food, advanceStatus, setStatus } = useData();
  const [, force] = useState(0);

  // live "time ago" refresh
  useEffect(() => {
    const t = setInterval(() => force((n) => n + 1), 15000);
    return () => clearInterval(t);
  }, []);

  if (!mounted) return null;

  const prepTime = (o: Order) => {
    const map = new Map(food.map((f) => [f.id, f.prepTime]));
    return Math.max(...o.items.map((i) => map.get(i.foodId) ?? 10), 5);
  };

  const newOrders = orders.filter((o) => o.status === "taken");

  return (
    <div>
      <PageHeader
        title="Kitchen Display"
        subtitle="Live tickets · tap a card to advance"
        actions={
          newOrders.length > 0 ? (
            <span className="chip animate-blink bg-danger text-white">
              🔔 {newOrders.length} new order{newOrders.length > 1 ? "s" : ""}
            </span>
          ) : undefined
        }
      />

      {/* New orders to accept */}
      {newOrders.length > 0 && (
        <div className="mb-5">
          <h3 className="mb-2 text-sm font-semibold text-muted">New — accept into kitchen</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {newOrders.map((o) => (
              <Ticket key={o.id} o={o} prep={prepTime(o)} color="var(--danger)" blink
                onClick={() => setStatus(o.id, "accepted")} cta="Accept" food={food} />
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const list = orders.filter((o) => o.status === col.status);
          return (
            <div key={col.status} className="rounded-2xl border border-border bg-surface/50 p-3">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="flex items-center gap-2 font-semibold">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: `rgb(${col.color})` }} />
                  {col.title}
                </span>
                <span className="chip bg-elevated text-muted">{list.length}</span>
              </div>
              <div className="space-y-3">
                <AnimatePresence>
                  {list.map((o) => (
                    <Ticket
                      key={o.id}
                      o={o}
                      prep={prepTime(o)}
                      color={col.color}
                      food={food}
                      onClick={() => advanceStatus(o.id)}
                      cta={col.status === "ready" ? "Picked up" : "Next"}
                    />
                  ))}
                </AnimatePresence>
                {list.length === 0 && (
                  <p className="py-6 text-center text-xs text-muted">Empty</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {orders.filter((o) => ["taken", "accepted", "preparing", "ready"].includes(o.status)).length === 0 && (
        <EmptyState icon="🍳" title="Kitchen is clear" hint="New orders will appear here instantly." />
      )}
    </div>
  );
}

function Ticket({
  o, prep, color, blink, onClick, cta, food,
}: {
  o: Order; prep: number; color: string; blink?: boolean; onClick: () => void; cta: string;
  food: ReturnType<typeof useData.getState>["food"];
}) {
  const vegMap = new Map(food.map((f) => [f.id, f.veg]));
  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`card w-full p-3 text-left ${blink ? "animate-blink" : ""}`}
      style={{ borderColor: `rgb(${color} / 0.55)`, borderWidth: 2 }}
    >
      <div className="flex items-center justify-between">
        <span className="font-display text-lg font-bold">
          {o.type === "dine-in" ? `#${o.number}` : `🥡 ${o.token}`}
        </span>
        <div className="flex items-center gap-1.5 text-xs text-muted">
          {o.priority && <Flag size={13} className="fill-danger text-danger" />}
          <Clock size={13} /> ~{prep}m · {timeAgo(o.createdAt)}
        </div>
      </div>
      <ul className="mt-2 space-y-1">
        {o.items.map((it) => (
          <li key={it.id} className="flex items-start gap-2 text-sm">
            <span
              className="mt-1 h-2.5 w-2.5 shrink-0 rounded-[2px] border"
              style={{ borderColor: vegMap.get(it.foodId) ? "#16a34a" : "#dc2626" }}
            />
            <span className="font-semibold">{it.qty}×</span>
            <span className="flex-1">
              {it.name}
              {it.notes && <em className="block text-xs font-medium text-warning">→ {it.notes}</em>}
            </span>
          </li>
        ))}
      </ul>
      <div
        className="mt-3 rounded-lg py-2 text-center text-sm font-semibold text-white"
        style={{ background: `rgb(${color})` }}
      >
        {cta}
      </div>
    </motion.button>
  );
}
