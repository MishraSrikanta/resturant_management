"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { useData } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import { PageHeader, VegBadge, Toggle, EmptyState } from "@/components/ui";
import { currency, uid } from "@/lib/format";
import type { FoodItem, FoodCategory } from "@/lib/types";

const CATEGORIES: FoodCategory[] = [
  "Starters", "Soups", "Main Course", "Biryani", "Chinese",
  "Indian", "Desserts", "Drinks", "Fast Food", "Combos",
];
const EMOJIS = ["🍛", "🍗", "🍚", "🍜", "🍲", "🥘", "🍔", "🍟", "🥗", "🍰", "🍮", "☕", "🥤", "🥭", "🌶️", "🧀", "🥞", "🫓", "🍱", "🥢"];

const blank = (): FoodItem => ({
  id: uid("food"),
  name: "",
  category: "Main Course",
  description: "",
  image: "🍛",
  cost: 0,
  profit: 0,
  price: 0,
  autoPrice: true,
  gstPercent: 5,
  prepTime: 10,
  veg: true,
  spicy: 0,
  available: true,
  availableToday: true,
  featured: false,
  recommended: false,
  stock: 50,
});

export default function FoodPage() {
  const mounted = useMounted();
  const { food, upsertFood, deleteFood, toggleAvailableToday } = useData();
  const [editing, setEditing] = useState<FoodItem | null>(null);

  if (!mounted) return null;

  return (
    <div>
      <PageHeader
        title="Food Management"
        subtitle={`${food.length} dishes · pricing, profit & GST`}
        actions={
          <button onClick={() => setEditing(blank())} className="btn-brand">
            <Plus size={16} /> Add Dish
          </button>
        }
      />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-elevated text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Dish</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Cost</th>
                <th className="px-4 py-3 text-right">Profit</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">GST</th>
                <th className="px-4 py-3 text-center">Today</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {food.map((f) => (
                <tr key={f.id} className="hover:bg-elevated/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-soft text-xl">
                        {f.image}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <VegBadge veg={f.veg} />
                          <span className="font-medium">{f.name}</span>
                        </div>
                        <div className="flex gap-1 mt-0.5">
                          {f.featured && <span className="chip bg-brand/15 text-brand !py-0">Featured</span>}
                          {f.recommended && <span className="chip bg-accent/15 text-accent !py-0">Recommended</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{f.category}</td>
                  <td className="px-4 py-3 text-right">{currency(f.cost)}</td>
                  <td className="px-4 py-3 text-right text-accent">{currency(f.profit)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-brand">{currency(f.price)}</td>
                  <td className="px-4 py-3 text-right text-muted">{f.gstPercent}%</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-center">
                      <Toggle checked={f.availableToday} onChange={() => toggleAvailableToday(f.id)} />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setEditing(f)} className="btn-ghost !px-2 !py-1.5">
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => confirm(`Delete ${f.name}?`) && deleteFood(f.id)}
                        className="btn-ghost !px-2 !py-1.5 text-danger"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {food.length === 0 && <EmptyState icon="🍳" title="No dishes yet" />}
      </div>

      <AnimatePresence>
        {editing && (
          <FoodForm
            initial={editing}
            onClose={() => setEditing(null)}
            onSave={(item) => {
              upsertFood(item);
              setEditing(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function FoodForm({
  initial,
  onClose,
  onSave,
}: {
  initial: FoodItem;
  onClose: () => void;
  onSave: (f: FoodItem) => void;
}) {
  const [f, setF] = useState<FoodItem>(initial);
  const set = (patch: Partial<FoodItem>) =>
    setF((prev) => {
      const next = { ...prev, ...patch };
      if (next.autoPrice) next.price = next.cost + next.profit;
      return next;
    });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-surface p-6 shadow-soft"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">
            {initial.name ? "Edit Dish" : "Add Dish"}
          </h2>
          <button onClick={onClose} className="btn-ghost !px-2">
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Dish Name</label>
            <input className="input" value={f.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description</label>
            <input className="input" value={f.description} onChange={(e) => set({ description: e.target.value })} />
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={f.category} onChange={(e) => set({ category: e.target.value as FoodCategory })}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Image</label>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-xl border border-border bg-elevated p-2">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => set({ image: e })}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-xl ${
                    f.image === e ? "bg-brand-gradient" : "hover:bg-border"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Profit calculator */}
          <div className="sm:col-span-2 rounded-2xl border border-border bg-elevated p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="label !mb-0">Profit Calculator</span>
              <label className="flex items-center gap-2 text-xs font-medium">
                Auto price
                <Toggle checked={f.autoPrice} onChange={(v) => set({ autoPrice: v })} />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">Food Cost</label>
                <input type="number" className="input" value={f.cost} onChange={(e) => set({ cost: +e.target.value })} />
              </div>
              <div>
                <label className="label">Desired Profit</label>
                <input type="number" className="input" value={f.profit} onChange={(e) => set({ profit: +e.target.value })} />
              </div>
              <div>
                <label className="label">Selling Price</label>
                <input
                  type="number"
                  className="input disabled:opacity-60"
                  disabled={f.autoPrice}
                  value={f.price}
                  onChange={(e) => set({ price: +e.target.value })}
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted">
              {f.autoPrice
                ? `Auto: ${currency(f.cost)} cost + ${currency(f.profit)} profit = ${currency(f.price)}`
                : `Manual price · margin ${currency(f.price - f.cost)}`}
            </p>
          </div>

          <div>
            <label className="label">GST %</label>
            <input type="number" className="input" value={f.gstPercent} onChange={(e) => set({ gstPercent: +e.target.value })} />
          </div>
          <div>
            <label className="label">Prep Time (min)</label>
            <input type="number" className="input" value={f.prepTime} onChange={(e) => set({ prepTime: +e.target.value })} />
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={f.veg ? "veg" : "nonveg"} onChange={(e) => set({ veg: e.target.value === "veg" })}>
              <option value="veg">Vegetarian</option>
              <option value="nonveg">Non-vegetarian</option>
            </select>
          </div>
          <div>
            <label className="label">Spicy Level (0-3)</label>
            <input type="number" min={0} max={3} className="input" value={f.spicy} onChange={(e) => set({ spicy: Math.max(0, Math.min(3, +e.target.value)) as FoodItem["spicy"] })} />
          </div>

          <div className="sm:col-span-2 grid grid-cols-3 gap-3">
            <ToggleRow label="Available" checked={f.available} onChange={(v) => set({ available: v })} />
            <ToggleRow label="Featured" checked={f.featured} onChange={(v) => set({ featured: v })} />
            <ToggleRow label="Recommended" checked={f.recommended} onChange={(v) => set({ recommended: v })} />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button
            onClick={() => f.name.trim() && onSave(f)}
            className="btn-brand"
            disabled={!f.name.trim()}
          >
            Save Dish
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-elevated px-3 py-2.5">
      <span className="text-sm font-medium">{label}</span>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}
