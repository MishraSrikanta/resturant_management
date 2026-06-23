"use client";

import { motion } from "framer-motion";
import type { OrderStatus, SpicyLevel } from "@/lib/types";

export function VegBadge({ veg, size = "sm" }: { veg: boolean; size?: "sm" | "md" }) {
  const px = size === "md" ? 16 : 13;
  return (
    <span
      title={veg ? "Vegetarian" : "Non-vegetarian"}
      className="inline-flex items-center justify-center rounded-[3px] border-2"
      style={{
        width: px,
        height: px,
        borderColor: veg ? "#16a34a" : "#dc2626",
      }}
    >
      <span
        className="rounded-full"
        style={{
          width: px / 2.4,
          height: px / 2.4,
          background: veg ? "#16a34a" : "#dc2626",
        }}
      />
    </span>
  );
}

export function SpicyBadge({ level }: { level: SpicyLevel }) {
  if (!level) return null;
  return (
    <span className="text-xs" title={`Spice level ${level}`}>
      {"🌶️".repeat(level)}
    </span>
  );
}

export const STATUS_META: Record<
  OrderStatus,
  { label: string; color: string; icon: string }
> = {
  taken: { label: "Order Taken", color: "#6b7280", icon: "📝" },
  accepted: { label: "Kitchen Accepted", color: "#2563eb", icon: "👨‍🍳" },
  preparing: { label: "Preparing", color: "#d97706", icon: "🔥" },
  ready: { label: "Ready to Serve", color: "#0891b2", icon: "🔔" },
  serving: { label: "Serving", color: "#7c3aed", icon: "🍽️" },
  "payment-pending": { label: "Payment Pending", color: "#db2777", icon: "💳" },
  completed: { label: "Completed", color: "#16a34a", icon: "✅" },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const m = STATUS_META[status];
  return (
    <motion.span
      layout
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="chip text-white"
      style={{ background: m.color }}
    >
      <span>{m.icon}</span>
      {m.label}
    </motion.span>
  );
}

export function Toggle({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-40 ${
        checked ? "bg-brand" : "bg-border"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow"
        style={{ left: checked ? 22 : 2 }}
      />
    </button>
  );
}

export function EmptyState({
  icon,
  title,
  hint,
}: {
  icon: string;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-3 opacity-60">{icon}</div>
      <p className="font-semibold text-fg">{title}</p>
      {hint && <p className="text-sm text-muted mt-1 max-w-xs">{hint}</p>}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
          {title}
        </h1>
        {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
