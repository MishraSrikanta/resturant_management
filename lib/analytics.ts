import type { FoodItem, Order } from "./types";
import { computeTotals } from "./totals";

const DAY = 86400000;

export function orderRevenue(o: Order): number {
  return computeTotals(o).grandTotal;
}

export function orderProfit(o: Order, food: FoodItem[]): number {
  const map = new Map(food.map((f) => [f.id, f]));
  return o.items.reduce((s, i) => {
    const fi = map.get(i.foodId);
    const unitProfit = fi ? fi.profit : i.price * 0.4;
    return s + unitProfit * i.qty;
  }, 0);
}

function isSameDay(ts: number, ref: number): boolean {
  const a = new Date(ts);
  const b = new Date(ref);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export interface DashboardStats {
  todaySales: number;
  monthSales: number;
  totalOrders: number;
  pending: number;
  inProgress: number;
  serving: number;
  paymentPending: number;
  completed: number;
  dineIn: number;
  takeaway: number;
  avgOrderValue: number;
  topSelling: { name: string; qty: number } | null;
  mostProfitable: { name: string; profit: number } | null;
  peakHour: string;
}

export function dashboardStats(
  orders: Order[],
  food: FoodItem[],
  now = Date.now()
): DashboardStats {
  const completed = orders.filter((o) => o.status === "completed");
  const month = new Date(now).getMonth();
  const year = new Date(now).getFullYear();

  const todaySales = completed
    .filter((o) => isSameDay(o.createdAt, now))
    .reduce((s, o) => s + orderRevenue(o), 0);

  const monthSales = completed
    .filter((o) => {
      const d = new Date(o.createdAt);
      return d.getMonth() === month && d.getFullYear() === year;
    })
    .reduce((s, o) => s + orderRevenue(o), 0);

  const active = orders.filter((o) => o.status !== "completed");
  const byStatus = (s: Order["status"]) =>
    orders.filter((o) => o.status === s).length;

  const qtyByFood = new Map<string, number>();
  const profitByFood = new Map<string, number>();
  const foodMap = new Map(food.map((f) => [f.id, f]));
  for (const o of completed) {
    for (const i of o.items) {
      qtyByFood.set(i.foodId, (qtyByFood.get(i.foodId) || 0) + i.qty);
      const fi = foodMap.get(i.foodId);
      const p = (fi ? fi.profit : i.price * 0.4) * i.qty;
      profitByFood.set(i.foodId, (profitByFood.get(i.foodId) || 0) + p);
    }
  }

  const topSelling = [...qtyByFood.entries()].sort((a, b) => b[1] - a[1])[0];
  const mostProfitable = [...profitByFood.entries()].sort((a, b) => b[1] - a[1])[0];

  const hourCount = new Array(24).fill(0);
  for (const o of completed) hourCount[new Date(o.createdAt).getHours()]++;
  const peak = hourCount.indexOf(Math.max(...hourCount));

  const completedRevenue = completed.reduce((s, o) => s + orderRevenue(o), 0);

  return {
    todaySales,
    monthSales,
    totalOrders: orders.length,
    pending: byStatus("taken") + byStatus("accepted"),
    inProgress: byStatus("preparing"),
    serving: byStatus("serving") + byStatus("ready"),
    paymentPending: byStatus("payment-pending"),
    completed: completed.length,
    dineIn: active.filter((o) => o.type === "dine-in").length,
    takeaway: active.filter((o) => o.type === "takeaway").length,
    avgOrderValue: completed.length ? completedRevenue / completed.length : 0,
    topSelling: topSelling
      ? { name: foodMap.get(topSelling[0])?.name ?? "—", qty: topSelling[1] }
      : null,
    mostProfitable: mostProfitable
      ? { name: foodMap.get(mostProfitable[0])?.name ?? "—", profit: mostProfitable[1] }
      : null,
    peakHour: `${peak % 12 || 12}${peak < 12 ? "AM" : "PM"}`,
  };
}

export function dailySalesSeries(orders: Order[], days = 14, now = Date.now()) {
  const completed = orders.filter((o) => o.status === "completed");
  const out: { label: string; sales: number; orders: number }[] = [];
  for (let d = days - 1; d >= 0; d--) {
    const ref = now - d * DAY;
    const dayOrders = completed.filter((o) => isSameDay(o.createdAt, ref));
    out.push({
      label: new Date(ref).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      sales: Math.round(dayOrders.reduce((s, o) => s + orderRevenue(o), 0)),
      orders: dayOrders.length,
    });
  }
  return out;
}

export function categorySalesSeries(orders: Order[], food: FoodItem[]) {
  const foodMap = new Map(food.map((f) => [f.id, f]));
  const totals = new Map<string, number>();
  for (const o of orders.filter((o) => o.status === "completed")) {
    for (const i of o.items) {
      const cat = foodMap.get(i.foodId)?.category ?? "Other";
      totals.set(cat, (totals.get(cat) || 0) + i.price * i.qty);
    }
  }
  return [...totals.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value);
}

export function paymentSeries(orders: Order[]) {
  const totals = new Map<string, number>();
  for (const o of orders.filter((o) => o.status === "completed")) {
    const m = o.payments[0]?.method ?? "cash";
    totals.set(m, (totals.get(m) || 0) + orderRevenue(o));
  }
  return [...totals.entries()].map(([name, value]) => ({
    name: name.toUpperCase(),
    value: Math.round(value),
  }));
}

export function employeeSeries(orders: Order[], userName: (id: string) => string) {
  const totals = new Map<string, number>();
  for (const o of orders.filter((o) => o.status === "completed")) {
    totals.set(o.employeeId, (totals.get(o.employeeId) || 0) + orderRevenue(o));
  }
  return [...totals.entries()]
    .map(([id, value]) => ({ name: userName(id), value: Math.round(value) }))
    .sort((a, b) => b.value - a.value);
}
