"use client";

import { motion } from "framer-motion";

export function StatCard({
  label,
  value,
  icon,
  accent = "var(--brand)",
  hint,
  index = 0,
}: {
  label: string;
  value: string;
  icon: string;
  accent?: string;
  hint?: string;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, type: "spring", stiffness: 200, damping: 22 }}
      whileHover={{ y: -4 }}
      className="card relative overflow-hidden p-5"
    >
      <div
        className="absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl"
        style={{ background: `rgb(${accent})` }}
      />
      <div className="flex items-start justify-between">
        <span className="text-sm font-medium text-muted">{label}</span>
        <span
          className="grid h-9 w-9 place-items-center rounded-xl text-lg"
          style={{ background: `rgb(${accent} / 0.14)` }}
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 font-display text-2xl font-bold tracking-tight">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </motion.div>
  );
}
