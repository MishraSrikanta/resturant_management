"use client";

import type { Order, RestaurantConfig } from "@/lib/types";
import { computeTotals, lineTotal } from "@/lib/totals";
import { currency, clock, dateStr } from "@/lib/format";

/** Deterministic decorative QR-style block (demo — pairs with a real UPI string in prod). */
function FauxQR({ seed }: { seed: number }) {
  const cells = Array.from({ length: 49 }, (_, i) => {
    const v = (seed * (i + 7) * 9301 + 49297) % 233280;
    return v / 233280 > 0.5;
  });
  return (
    <div className="grid grid-cols-7 gap-[2px]" style={{ width: 84 }}>
      {cells.map((on, i) => (
        <span
          key={i}
          style={{ width: 10, height: 10, background: on ? "#000" : "transparent" }}
        />
      ))}
    </div>
  );
}

export function Receipt({
  order,
  config,
  employeeName,
  tableName,
  width = "a4",
}: {
  order: Order;
  config: RestaurantConfig;
  employeeName: string;
  tableName?: string;
  width?: "a4" | "thermal";
}) {
  const t = computeTotals(order);
  const invoiceNo = `INV-${order.number}`;
  const thermal = width === "thermal";

  return (
    <div
      className={`mx-auto bg-white text-black ${thermal ? "p-3 text-[11px]" : "p-8 text-sm"}`}
      style={{ width: thermal ? 300 : "100%", maxWidth: thermal ? 300 : 640 }}
    >
      <div className="text-center">
        <div className={thermal ? "text-2xl" : "text-4xl"}>{config.logo}</div>
        <h2 className={`font-bold ${thermal ? "text-base" : "text-2xl"}`}>{config.name}</h2>
        <p className="text-xs">{config.tagline}</p>
        <p className="text-xs">{config.address}</p>
        <p className="text-xs">{config.phone}</p>
        <p className="text-xs">GSTIN: {config.gstNumber}</p>
      </div>

      <div className="my-3 border-t border-dashed border-black" />

      <div className="grid grid-cols-2 gap-1 text-xs">
        <span>Invoice: {invoiceNo}</span>
        <span className="text-right">Order: #{order.number}</span>
        <span>{dateStr(order.createdAt)}</span>
        <span className="text-right">{clock(order.createdAt)}</span>
        <span>Cashier: {employeeName}</span>
        <span className="text-right">
          {order.type === "dine-in" ? `Table ${tableName ?? ""}` : `Token #${order.token}`}
        </span>
      </div>

      <div className="my-3 border-t border-dashed border-black" />

      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-black text-left">
            <th className="py-1">Item</th>
            <th className="py-1 text-center">Qty</th>
            <th className="py-1 text-right">Rate</th>
            <th className="py-1 text-right">Amt</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((it) => (
            <tr key={it.id}>
              <td className="py-0.5">{it.name}</td>
              <td className="py-0.5 text-center">{it.qty}</td>
              <td className="py-0.5 text-right">{it.price.toFixed(0)}</td>
              <td className="py-0.5 text-right">{lineTotal(it).toFixed(0)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="my-3 border-t border-dashed border-black" />

      <div className="space-y-0.5 text-xs">
        <Line label="Subtotal" value={currency(t.subtotal)} />
        {t.discount > 0 && <Line label="Discount" value={`− ${currency(t.discount)}`} />}
        {order.gstEnabled && <Line label="GST" value={currency(t.gst)} />}
        <div className="mt-1 flex justify-between border-t border-black pt-1 text-base font-bold">
          <span>Grand Total</span>
          <span>{currency(t.grandTotal)}</span>
        </div>
      </div>

      {order.payments.length > 0 && (
        <p className="mt-2 text-xs">
          Paid via {order.payments.map((p) => p.method.toUpperCase()).join(" + ")}
        </p>
      )}

      <div className="mt-4 flex flex-col items-center gap-1">
        <FauxQR seed={order.number} />
        <p className="text-[10px]">Scan to pay / review</p>
      </div>

      <p className="mt-3 text-center text-xs font-medium">{config.thankYouMessage}</p>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
