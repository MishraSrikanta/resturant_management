"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  FoodItem,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
  RestaurantConfig,
  RestaurantTable,
  TableStatus,
  User,
} from "./types";
import {
  SEED_CONFIG,
  SEED_FOOD,
  SEED_TABLES,
  SEED_USERS,
  buildSeedOrders,
} from "./seed";
import { uid } from "./format";

export const STATUS_FLOW: OrderStatus[] = [
  "taken",
  "accepted",
  "preparing",
  "ready",
  "serving",
  "payment-pending",
  "completed",
];

interface DataState {
  config: RestaurantConfig;
  users: User[];
  food: FoodItem[];
  tables: RestaurantTable[];
  orders: Order[];
  orderCounter: number;
  tokenCounter: number;

  // config / users
  updateConfig: (patch: Partial<RestaurantConfig>) => void;
  upsertUser: (user: User) => void;
  deleteUser: (id: string) => void;

  // food
  upsertFood: (item: FoodItem) => void;
  deleteFood: (id: string) => void;
  toggleAvailableToday: (id: string) => void;

  // tables
  setTableStatus: (id: string, status: TableStatus) => void;

  // orders
  createOrder: (
    init: Pick<Order, "type" | "employeeId"> &
      Partial<Pick<Order, "tableId" | "customerName" | "customerPhone">>
  ) => string;
  addItem: (orderId: string, food: FoodItem) => void;
  updateItem: (orderId: string, itemId: string, patch: Partial<OrderItem>) => void;
  removeItem: (orderId: string, itemId: string) => void;
  setStatus: (orderId: string, status: OrderStatus) => void;
  advanceStatus: (orderId: string) => void;
  setDiscount: (orderId: string, type: "percent" | "fixed", value: number) => void;
  setGstEnabled: (orderId: string, enabled: boolean) => void;
  togglePriority: (orderId: string) => void;
  moveOrderToTable: (orderId: string, tableId: string) => void;
  completePayment: (orderId: string, payments: Payment[]) => void;

  resetDemo: () => void;
}

function touch(o: Order): Order {
  return { ...o, updatedAt: Date.now() };
}

function freshState() {
  const now = Date.now();
  const orders = buildSeedOrders(SEED_FOOD, now);
  return {
    config: SEED_CONFIG,
    users: SEED_USERS,
    food: SEED_FOOD,
    tables: SEED_TABLES,
    orders,
    orderCounter: 1100,
    tokenCounter: 200,
  };
}

export const useData = create<DataState>()(
  persist(
    (set, get) => ({
      ...freshState(),

      updateConfig: (patch) =>
        set((s) => ({ config: { ...s.config, ...patch } })),

      upsertUser: (user) =>
        set((s) => {
          const exists = s.users.some((u) => u.id === user.id);
          return {
            users: exists
              ? s.users.map((u) => (u.id === user.id ? user : u))
              : [...s.users, user],
          };
        }),

      deleteUser: (id) =>
        set((s) => ({ users: s.users.filter((u) => u.id !== id) })),

      upsertFood: (item) =>
        set((s) => {
          const exists = s.food.some((x) => x.id === item.id);
          return {
            food: exists
              ? s.food.map((x) => (x.id === item.id ? item : x))
              : [...s.food, item],
          };
        }),

      deleteFood: (id) =>
        set((s) => ({ food: s.food.filter((x) => x.id !== id) })),

      toggleAvailableToday: (id) =>
        set((s) => ({
          food: s.food.map((x) =>
            x.id === id ? { ...x, availableToday: !x.availableToday } : x
          ),
        })),

      setTableStatus: (id, status) =>
        set((s) => ({
          tables: s.tables.map((t) => (t.id === id ? { ...t, status } : t)),
        })),

      createOrder: (init) => {
        const id = uid("ord");
        set((s) => {
          const isTakeaway = init.type === "takeaway";
          const order: Order = {
            id,
            number: s.orderCounter + 1,
            type: init.type,
            tableId: init.tableId,
            token: isTakeaway ? s.tokenCounter + 1 : undefined,
            customerName: init.customerName,
            customerPhone: init.customerPhone,
            employeeId: init.employeeId,
            items: [],
            status: "taken",
            discountType: "percent",
            discountValue: 0,
            gstEnabled: true,
            payments: [],
            createdAt: Date.now(),
            updatedAt: Date.now(),
            priority: false,
          };
          return {
            orders: [order, ...s.orders],
            orderCounter: s.orderCounter + 1,
            tokenCounter: isTakeaway ? s.tokenCounter + 1 : s.tokenCounter,
            tables: init.tableId
              ? s.tables.map((t) =>
                  t.id === init.tableId ? { ...t, status: "occupied" } : t
                )
              : s.tables,
          };
        });
        return id;
      },

      addItem: (orderId, food) =>
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id !== orderId) return o;
            const existing = o.items.find((i) => i.foodId === food.id && !i.notes);
            if (existing) {
              return touch({
                ...o,
                items: o.items.map((i) =>
                  i.id === existing.id ? { ...i, qty: i.qty + 1 } : i
                ),
              });
            }
            const item: OrderItem = {
              id: uid("oi"),
              foodId: food.id,
              name: food.name,
              price: food.price,
              gstPercent: food.gstPercent,
              qty: 1,
              notes: "",
            };
            return touch({ ...o, items: [...o.items, item] });
          }),
        })),

      updateItem: (orderId, itemId, patch) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? touch({
                  ...o,
                  items: o.items
                    .map((i) => (i.id === itemId ? { ...i, ...patch } : i))
                    .filter((i) => i.qty > 0),
                })
              : o
          ),
        })),

      removeItem: (orderId, itemId) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? touch({ ...o, items: o.items.filter((i) => i.id !== itemId) })
              : o
          ),
        })),

      setStatus: (orderId, status) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId ? touch({ ...o, status }) : o
          ),
        })),

      advanceStatus: (orderId) =>
        set((s) => ({
          orders: s.orders.map((o) => {
            if (o.id !== orderId) return o;
            const idx = STATUS_FLOW.indexOf(o.status);
            const next = STATUS_FLOW[Math.min(idx + 1, STATUS_FLOW.length - 1)];
            return touch({ ...o, status: next });
          }),
        })),

      setDiscount: (orderId, type, value) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? touch({ ...o, discountType: type, discountValue: value })
              : o
          ),
        })),

      setGstEnabled: (orderId, enabled) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId ? touch({ ...o, gstEnabled: enabled }) : o
          ),
        })),

      togglePriority: (orderId) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId ? touch({ ...o, priority: !o.priority }) : o
          ),
        })),

      moveOrderToTable: (orderId, tableId) =>
        set((s) => {
          const order = s.orders.find((o) => o.id === orderId);
          const from = order?.tableId;
          return {
            orders: s.orders.map((o) =>
              o.id === orderId ? touch({ ...o, tableId }) : o
            ),
            tables: s.tables.map((t) => {
              if (t.id === tableId) return { ...t, status: "occupied" };
              if (t.id === from) return { ...t, status: "cleaning" };
              return t;
            }),
          };
        }),

      completePayment: (orderId, payments) =>
        set((s) => {
          const order = s.orders.find((o) => o.id === orderId);
          return {
            orders: s.orders.map((o) =>
              o.id === orderId
                ? touch({ ...o, payments, status: "completed" })
                : o
            ),
            tables:
              order?.tableId != null
                ? s.tables.map((t) =>
                    t.id === order.tableId ? { ...t, status: "cleaning" } : t
                  )
                : s.tables,
          };
        }),

      resetDemo: () => set(freshState()),
    }),
    {
      name: "gourmet-pos-data",
      version: 1,
    }
  )
);
