"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Printer, Download, Check, Banknote, Smartphone, CreditCard, Wallet, Split } from "lucide-react";
import { useData } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import { useUserName } from "@/lib/auth";
import { Receipt } from "@/components/Receipt";
import { PageHeader, EmptyState } from "@/components/ui";
import { computeTotals } from "@/lib/totals";
import { currency } from "@/lib/format";
import type { PaymentMethod } from "@/lib/types";

export default function BillingPage() {
  return (
    <Suspense fallback={null}>
      <Billing />
    </Suspense>
  );
}

const METHODS: { key: PaymentMethod; label: string; icon: React.ElementType }[] = [
  { key: "cash", label: "Cash", icon: Banknote },
  { key: "upi", label: "UPI", icon: Smartphone },
  { key: "card", label: "Card", icon: CreditCard },
  { key: "wallet", label: "Wallet", icon: Wallet },
  { key: "mixed", label: "Mixed", icon: Split },
];

function Billing() {
  const mounted = useMounted();
  const router = useRouter();
  const params = useSearchParams();
  const { orders, config, tables, completePayment } = useData();
  const userName = useUserName();

  const billable = orders.filter((o) => o.status === "payment-pending");
  const selectedId = params.get("order") ?? billable[0]?.id;
  const order = orders.find((o) => o.id === selectedId);

  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [paperWidth, setPaperWidth] = useState<"a4" | "thermal">("thermal");

  const totals = useMemo(() => (order ? computeTotals(order) : null), [order]);

  if (!mounted) return null;

  if (!order || !totals) {
    return (
      <div>
        <PageHeader title="Billing" subtitle="Bills appear when an order reaches Payment Pending" />
        <EmptyState icon="🧾" title="No bills ready" hint="Advance an order to “Payment Pending” from the Orders screen." />
      </div>
    );
  }

  const tableName = tables.find((t) => t.id === order.tableId)?.name;

  const pay = () => {
    completePayment(order.id, [{ method, amount: totals.grandTotal }]);
    router.replace("/orders");
  };

  return (
    <div>
      <PageHeader
        title="Billing"
        subtitle={`Invoice for Order #${order.number}`}
        actions={
          billable.length > 1 ? (
            <select
              value={order.id}
              onChange={(e) => router.replace(`/billing?order=${e.target.value}`)}
              className="input !w-auto"
            >
              {billable.map((o) => (
                <option key={o.id} value={o.id}>
                  #{o.number} · {currency(computeTotals(o).grandTotal)}
                </option>
              ))}
            </select>
          ) : undefined
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        {/* Receipt preview */}
        <div className="card overflow-hidden p-5">
          <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex rounded-xl border border-border bg-elevated p-1">
              {(["thermal", "a4"] as const).map((w) => (
                <button
                  key={w}
                  onClick={() => setPaperWidth(w)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                    paperWidth === w ? "bg-brand-gradient text-white" : "text-muted"
                  }`}
                >
                  {w === "thermal" ? "Thermal 58/80mm" : "A4 Invoice"}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => window.print()} className="btn-ghost"><Printer size={16} /> Print</button>
              <button onClick={() => window.print()} className="btn-ghost"><Download size={16} /> PDF</button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl bg-neutral-100 p-4 dark:bg-neutral-800">
            <div id="print-area" className="rounded-lg shadow-soft">
              <Receipt order={order} config={config} employeeName={userName(order.employeeId)} tableName={tableName} width={paperWidth} />
            </div>
          </div>
        </div>

        {/* Payment panel */}
        <div className="no-print lg:sticky lg:top-20 lg:h-fit">
          <div className="card p-5">
            <h3 className="font-semibold">Payment</h3>
            <div className="mt-3 rounded-2xl bg-brand-gradient p-5 text-center text-white">
              <p className="text-sm opacity-90">Amount Due</p>
              <p className="font-display text-4xl font-bold">{currency(totals.grandTotal)}</p>
            </div>

            <p className="label mt-5">Payment Method</p>
            <div className="grid grid-cols-3 gap-2">
              {METHODS.map((m) => {
                const Icon = m.icon;
                const active = method === m.key;
                return (
                  <button
                    key={m.key}
                    onClick={() => setMethod(m.key)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium transition ${
                      active ? "border-brand bg-brand-soft text-brand" : "border-border bg-elevated text-muted"
                    }`}
                  >
                    <Icon size={18} />
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-1.5 text-sm">
              <Row label="Subtotal" value={currency(totals.subtotal)} />
              {totals.discount > 0 && <Row label="Discount" value={`− ${currency(totals.discount)}`} />}
              {order.gstEnabled && <Row label="GST" value={currency(totals.gst)} />}
            </div>

            <motion.button whileTap={{ scale: 0.98 }} onClick={pay} className="btn-brand mt-5 w-full !py-3">
              <Check size={18} /> Complete Payment & Close
            </motion.button>
            <p className="mt-2 text-center text-[11px] text-muted">
              Order moves to Completed · table frees automatically
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span>{value}</span>
    </div>
  );
}
