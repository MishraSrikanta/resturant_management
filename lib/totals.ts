import type { Order, OrderItem, TotalsBreakdown } from "./types";

export function lineTotal(item: OrderItem): number {
  return item.price * item.qty;
}

export function computeTotals(order: Order): TotalsBreakdown {
  const subtotal = order.items.reduce((s, i) => s + lineTotal(i), 0);

  let discount = 0;
  if (order.discountValue > 0) {
    discount =
      order.discountType === "percent"
        ? (subtotal * order.discountValue) / 100
        : Math.min(order.discountValue, subtotal);
  }

  const taxable = Math.max(0, subtotal - discount);

  let gst = 0;
  if (order.gstEnabled) {
    // GST is per-item (rates can differ); apply the discount proportionally.
    const ratio = subtotal > 0 ? taxable / subtotal : 0;
    gst = order.items.reduce(
      (s, i) => s + lineTotal(i) * ratio * (i.gstPercent / 100),
      0
    );
  }

  const grandTotal = taxable + gst;
  return {
    subtotal: round(subtotal),
    discount: round(discount),
    taxable: round(taxable),
    gst: round(gst),
    grandTotal: round(grandTotal),
  };
}

export function round(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
