"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { useData } from "@/lib/store";
import { currency } from "@/lib/format";

type Hit = { label: string; sub: string; href: string; icon: string };

export function GlobalSearch({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { food, orders, tables, users } = useData();
  const [q, setQ] = useState("");

  const hits = useMemo<Hit[]>(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const out: Hit[] = [];
    for (const f of food) {
      if (f.name.toLowerCase().includes(term) || f.category.toLowerCase().includes(term))
        out.push({ label: f.name, sub: `${f.category} · ${currency(f.price)}`, href: "/food", icon: f.image });
    }
    for (const o of orders) {
      if (
        String(o.number).includes(term) ||
        String(o.token ?? "").includes(term) ||
        o.customerName?.toLowerCase().includes(term)
      )
        out.push({
          label: `Order #${o.number}`,
          sub: `${o.type} · ${o.status}`,
          href: "/orders",
          icon: "🧾",
        });
    }
    for (const t of tables) {
      if (t.name.toLowerCase().includes(term))
        out.push({ label: `Table ${t.name}`, sub: `${t.zone} · ${t.status}`, href: "/orders", icon: "🪑" });
    }
    for (const u of users) {
      if (u.name.toLowerCase().includes(term))
        out.push({ label: u.name, sub: u.responsibility, href: "/settings", icon: "👤" });
    }
    return out.slice(0, 10);
  }, [q, food, orders, tables, users]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-start justify-center bg-black/50 p-4 pt-[12vh]"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: -12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl bg-surface shadow-soft border border-border"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search size={18} className="text-muted" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search food, orders, tables, employees…"
            className="flex-1 bg-transparent py-4 text-sm outline-none"
          />
          <button onClick={onClose} className="text-muted hover:text-fg">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {q && hits.length === 0 && (
            <p className="py-8 text-center text-sm text-muted">No results for “{q}”</p>
          )}
          {hits.map((h, i) => (
            <button
              key={i}
              onClick={() => {
                router.push(h.href);
                onClose();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-elevated"
            >
              <span className="text-xl">{h.icon}</span>
              <span className="flex-1">
                <span className="block text-sm font-medium">{h.label}</span>
                <span className="block text-xs text-muted">{h.sub}</span>
              </span>
            </button>
          ))}
          {!q && (
            <p className="py-8 text-center text-sm text-muted">
              Type to search across the whole system.
            </p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
