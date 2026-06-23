"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Minus, Plus, Trash2, StickyNote, Flag, Move, Receipt, ChefHat,
} from "lucide-react";
import { useData, STATUS_FLOW } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import { useCan } from "@/lib/auth";
import { computeTotals } from "@/lib/totals";
import { currency } from "@/lib/format";
import { VegBadge, StatusBadge, STATUS_META, Toggle, EmptyState } from "@/components/ui";
import type { FoodCategory } from "@/lib/types";

const CATEGORIES: (FoodCategory | "All")[] = [
  "All", "Starters", "Soups", "Main Course", "Biryani", "Chinese",
  "Indian", "Desserts", "Drinks", "Fast Food", "Combos",
];
const QUICK_NOTES = ["Less Spicy", "Extra Cheese", "No Onion", "Extra Butter", "Jain", "Pack separately"];

export default function OrderEditor() {
  const mounted = useMounted();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const can = useCan();
  const {
    orders, food, tables, addItem, updateItem, removeItem, advanceStatus,
    setDiscount, setGstEnabled, togglePriority, moveOrderToTable,
  } = useData();

  const order = orders.find((o) => o.id === id);
  const [cat, setCat] = useState<FoodCategory | "All">("All");
  const [query, setQuery] = useState("");
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [moveModal, setMoveModal] = useState(false);

  const available = useMemo(
    () =>
      food.filter(
        (f) =>
          f.available && f.availableToday &&
          (cat === "All" || f.category === cat) &&
          f.name.toLowerCase().includes(query.toLowerCase())
      ),
    [food, cat, query]
  );

  if (!mounted) return null;
  if (!order)
    return <EmptyState icon="❓" title="Order not found" hint="It may have been completed." />;

  const totals = computeTotals(order);
  const statusIdx = STATUS_FLOW.indexOf(order.status);
  const tableName = tables.find((t) => t.id === order.tableId)?.name;
  const nextLabel = statusIdx < STATUS_FLOW.length - 1 ? STATUS_META[STATUS_FLOW[statusIdx + 1]].label : null;
  const noteItem = order.items.find((i) => i.id === noteFor);

  const applyDiscount = (v: number) => {
    const capped = order.discountType === "percent" ? Math.min(v, can.maxDiscount) : v;
    setDiscount(order.id, order.discountType, capped);
  };

  return (
    <div className="pb-24 lg:pb-0">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button onClick={() => router.push("/orders")} className="btn-ghost !px-2.5">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="font-display text-2xl font-bold">
            Order #{order.number}
          </h1>
          <p className="text-sm text-muted">
            {order.type === "dine-in" ? `🪑 Table ${tableName}` : `🥡 Token #${order.token}`}
            {order.customerName ? ` · ${order.customerName}` : ""}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <StatusBadge status={order.status} />
          <button
            onClick={() => togglePriority(order.id)}
            className={`btn-ghost !px-2.5 ${order.priority ? "text-danger" : ""}`}
            title="Mark priority"
          >
            <Flag size={16} className={order.priority ? "fill-danger" : ""} />
          </button>
          {order.type === "dine-in" && (
            <button onClick={() => setMoveModal(true)} className="btn-ghost !px-2.5" title="Move table">
              <Move size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Status stepper */}
      <div className="no-scrollbar mb-5 flex gap-1 overflow-x-auto">
        {STATUS_FLOW.map((s, i) => (
          <div
            key={s}
            className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
            style={{
              background: i <= statusIdx ? `rgb(${i === statusIdx ? "var(--brand)" : "var(--border)"})` : "transparent",
              color: i === statusIdx ? "#fff" : i < statusIdx ? "rgb(var(--fg))" : "rgb(var(--muted))",
            }}
          >
            {STATUS_META[s].icon} {STATUS_META[s].label}
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        {/* Menu picker */}
        <div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search to add dishes…"
            className="input mb-3"
          />
          <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`chip shrink-0 border ${
                  cat === c ? "border-brand bg-brand text-white" : "border-border bg-elevated text-muted"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {available.map((f) => (
              <motion.button
                key={f.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => addItem(order.id, f)}
                className="card flex items-center gap-2 p-2.5 text-left"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand-soft text-2xl">
                  {f.image}
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1">
                    <VegBadge veg={f.veg} />
                    <span className="truncate text-sm font-medium">{f.name}</span>
                  </span>
                  <span className="block text-sm font-semibold text-brand">{currency(f.price)}</span>
                </span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Cart */}
        <div className="lg:sticky lg:top-20 lg:h-fit">
          <div className="card flex flex-col">
            <div className="border-b border-border p-4">
              <h3 className="font-semibold">Order Items ({order.items.length})</h3>
            </div>
            <div className="max-h-[40vh] overflow-y-auto p-2 lg:max-h-[44vh]">
              <AnimatePresence>
                {order.items.length === 0 && (
                  <p className="py-8 text-center text-sm text-muted">Tap dishes to add them.</p>
                )}
                {order.items.map((it) => (
                  <motion.div
                    key={it.id}
                    layout
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 rounded-xl p-2 hover:bg-elevated"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{it.name}</p>
                      <p className="text-xs text-muted">{currency(it.price)}{it.notes && ` · ${it.notes}`}</p>
                    </div>
                    <div className="flex items-center gap-1 rounded-lg bg-elevated">
                      <button onClick={() => updateItem(order.id, it.id, { qty: it.qty - 1 })} className="grid h-7 w-7 place-items-center"><Minus size={13} /></button>
                      <span className="w-5 text-center text-sm font-semibold">{it.qty}</span>
                      <button onClick={() => updateItem(order.id, it.id, { qty: it.qty + 1 })} className="grid h-7 w-7 place-items-center"><Plus size={13} /></button>
                    </div>
                    <button onClick={() => setNoteFor(it.id)} className="grid h-7 w-7 place-items-center text-muted hover:text-fg"><StickyNote size={14} /></button>
                    <button onClick={() => removeItem(order.id, it.id)} className="grid h-7 w-7 place-items-center text-danger"><Trash2 size={14} /></button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Totals */}
            <div className="space-y-2 border-t border-border p-4 text-sm">
              <Row label="Subtotal" value={currency(totals.subtotal)} />
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Discount</span>
                <div className="flex items-center gap-1">
                  <select
                    value={order.discountType}
                    onChange={(e) => setDiscount(order.id, e.target.value as "percent" | "fixed", order.discountValue)}
                    className="rounded-lg border border-border bg-elevated px-1.5 py-1 text-xs"
                  >
                    <option value="percent">%</option>
                    <option value="fixed">₹</option>
                  </select>
                  <input
                    type="number"
                    value={order.discountValue}
                    onChange={(e) => applyDiscount(+e.target.value)}
                    className="w-16 rounded-lg border border-border bg-elevated px-2 py-1 text-right text-xs"
                  />
                </div>
              </div>
              {totals.discount > 0 && <Row label="" value={`− ${currency(totals.discount)}`} muted />}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted">
                  GST
                  <Toggle checked={order.gstEnabled} onChange={(v) => setGstEnabled(order.id, v)} disabled={!can.canEditGst} />
                </span>
                <span>{currency(totals.gst)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 font-display text-lg font-bold">
                <span>Grand Total</span>
                <span className="text-brand">{currency(totals.grandTotal)}</span>
              </div>
              {can.maxDiscount < 100 && (
                <p className="text-[11px] text-muted">Your discount cap: {can.maxDiscount}%</p>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-2 border-t border-border p-4">
              {order.status === "payment-pending" ? (
                <button onClick={() => router.push(`/billing?order=${order.id}`)} className="btn-brand w-full">
                  <Receipt size={16} /> Proceed to Bill
                </button>
              ) : nextLabel ? (
                <button
                  onClick={() => advanceStatus(order.id)}
                  disabled={order.items.length === 0}
                  className="btn-brand w-full"
                >
                  <ChefHat size={16} /> {order.status === "taken" ? "Send to Kitchen" : `Mark ${nextLabel}`}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border glass px-4 py-3 lg:hidden">
        <div className="leading-tight">
          <p className="text-[11px] text-muted">{order.items.length} items</p>
          <p className="font-display text-lg font-bold text-brand">{currency(totals.grandTotal)}</p>
        </div>
        {order.status === "payment-pending" ? (
          <button onClick={() => router.push(`/billing?order=${order.id}`)} className="btn-brand ml-auto flex-1 max-w-[60%]">
            <Receipt size={16} /> Proceed to Bill
          </button>
        ) : nextLabel ? (
          <button
            onClick={() => advanceStatus(order.id)}
            disabled={order.items.length === 0}
            className="btn-brand ml-auto flex-1 max-w-[60%]"
          >
            <ChefHat size={16} /> {order.status === "taken" ? "Send to Kitchen" : `Mark ${nextLabel}`}
          </button>
        ) : null}
      </div>

      {/* Note modal */}
      <AnimatePresence>
        {noteItem && (
          <Modal onClose={() => setNoteFor(null)} title={`Note · ${noteItem.name}`}>
            <input
              autoFocus
              className="input"
              defaultValue={noteItem.notes}
              placeholder="e.g. Less spicy, no onion"
              onChange={(e) => updateItem(order.id, noteItem.id, { notes: e.target.value })}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_NOTES.map((n) => (
                <button
                  key={n}
                  onClick={() => updateItem(order.id, noteItem.id, { notes: n })}
                  className="chip border border-border bg-elevated"
                >
                  {n}
                </button>
              ))}
            </div>
            <button onClick={() => setNoteFor(null)} className="btn-brand mt-4 w-full">Done</button>
          </Modal>
        )}
      </AnimatePresence>

      {/* Move table modal */}
      <AnimatePresence>
        {moveModal && (
          <Modal onClose={() => setMoveModal(false)} title="Move to table">
            <div className="grid grid-cols-4 gap-2">
              {tables.map((t) => (
                <button
                  key={t.id}
                  disabled={t.id === order.tableId || (t.status !== "available" && t.status !== "cleaning")}
                  onClick={() => {
                    moveOrderToTable(order.id, t.id);
                    setMoveModal(false);
                  }}
                  className="btn-ghost h-14 disabled:opacity-40"
                >
                  {t.name}
                </button>
              ))}
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted">{label}</span>
      <span className={muted ? "text-muted" : ""}>{value}</span>
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-surface p-5 shadow-soft"
      >
        <h3 className="mb-3 font-semibold">{title}</h3>
        {children}
      </motion.div>
    </motion.div>
  );
}
