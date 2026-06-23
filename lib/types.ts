// ─────────────────────────────────────────────────────────────
// Domain types for the Restaurant Management System
// ─────────────────────────────────────────────────────────────

export type Role = "owner" | "manager" | "employee";

/** Every navigable feature is a "module". Access is granted per-user. */
export type ModuleKey =
  | "dashboard"
  | "menu"
  | "food"
  | "orders"
  | "kds"
  | "billing"
  | "reports"
  | "history"
  | "settings";

export interface ModuleMeta {
  key: ModuleKey;
  label: string;
  description: string;
  /** Roles that may be granted this module at all. */
  allowedRoles: Role[];
}

export interface User {
  id: string;
  name: string;
  pin: string; // simple offline auth (4-6 digits)
  role: Role;
  responsibility: string; // free-text job description, e.g. "Cashier", "Head Chef"
  /** Modules this login can see. Admin-configurable, overrides role defaults. */
  modules: ModuleKey[];
  /** Which module loads first after this user logs in. */
  defaultModule: ModuleKey;
  active: boolean;
  maxDiscountPercent: number; // permission: discount cap
  canEditGst: boolean;
  avatarColor: string;
}

export type FoodCategory =
  | "Starters"
  | "Soups"
  | "Main Course"
  | "Biryani"
  | "Chinese"
  | "Indian"
  | "Desserts"
  | "Drinks"
  | "Fast Food"
  | "Combos";

export type SpicyLevel = 0 | 1 | 2 | 3;

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  description: string;
  image: string; // emoji or url
  cost: number; // food cost
  profit: number; // desired profit
  price: number; // selling price (manual or auto = cost + profit)
  autoPrice: boolean;
  gstPercent: number;
  prepTime: number; // minutes
  veg: boolean;
  spicy: SpicyLevel;
  available: boolean; // permanent availability
  availableToday: boolean; // daily toggle
  featured: boolean;
  recommended: boolean;
  stock: number; // future: low-stock support
}

export type OrderType = "dine-in" | "takeaway";

export type OrderStatus =
  | "taken"
  | "accepted"
  | "preparing"
  | "ready"
  | "serving"
  | "payment-pending"
  | "completed";

export interface OrderItem {
  id: string;
  foodId: string;
  name: string;
  price: number;
  gstPercent: number;
  qty: number;
  notes: string;
}

export type PaymentMethod = "cash" | "upi" | "card" | "wallet" | "mixed";

export interface Payment {
  method: PaymentMethod;
  amount: number;
}

export interface Order {
  id: string;
  number: number;
  type: OrderType;
  tableId?: string;
  token?: number;
  customerName?: string;
  customerPhone?: string;
  employeeId: string;
  items: OrderItem[];
  status: OrderStatus;
  discountType: "percent" | "fixed";
  discountValue: number;
  gstEnabled: boolean;
  payments: Payment[];
  createdAt: number;
  updatedAt: number;
  priority: boolean;
}

export type TableStatus = "available" | "occupied" | "reserved" | "cleaning";

export interface RestaurantTable {
  id: string;
  name: string;
  seats: number;
  status: TableStatus;
  zone: string;
}

export interface RestaurantConfig {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  gstNumber: string;
  logo: string; // emoji
  currency: string;
  defaultGstPercent: number;
  thankYouMessage: string;
}

export interface TotalsBreakdown {
  subtotal: number;
  discount: number;
  taxable: number;
  gst: number;
  grandTotal: number;
}
