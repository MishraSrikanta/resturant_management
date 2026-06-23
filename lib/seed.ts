import { ROLE_DEFAULT_MODULES } from "./modules";
import type {
  FoodItem,
  Order,
  RestaurantConfig,
  RestaurantTable,
  User,
} from "./types";
import { uid } from "./format";

export const SEED_CONFIG: RestaurantConfig = {
  name: "Saffron & Smoke",
  tagline: "Modern Indian Kitchen",
  address: "12 Marine Drive, Mumbai 400020",
  phone: "+91 98200 11223",
  gstNumber: "27ABCDE1234F1Z5",
  logo: "🍛",
  currency: "₹",
  defaultGstPercent: 5,
  thankYouMessage: "Thank you for dining with us. Please visit again!",
};

export const SEED_USERS: User[] = [
  {
    id: "u_owner",
    name: "Aarav Mehta",
    pin: "1111",
    role: "owner",
    responsibility: "Proprietor",
    modules: ROLE_DEFAULT_MODULES.owner,
    defaultModule: "dashboard",
    active: true,
    maxDiscountPercent: 100,
    canEditGst: true,
    avatarColor: "#C75930",
  },
  {
    id: "u_manager",
    name: "Priya Nair",
    pin: "2222",
    role: "manager",
    responsibility: "Floor Manager",
    modules: ROLE_DEFAULT_MODULES.manager,
    defaultModule: "dashboard",
    active: true,
    maxDiscountPercent: 25,
    canEditGst: true,
    avatarColor: "#107A57",
  },
  {
    id: "u_cashier",
    name: "Rohit Sharma",
    pin: "3333",
    role: "employee",
    responsibility: "Cashier",
    modules: ["orders", "billing", "menu"],
    defaultModule: "billing",
    active: true,
    maxDiscountPercent: 10,
    canEditGst: false,
    avatarColor: "#2563EB",
  },
  {
    id: "u_chef",
    name: "Imran Khan",
    pin: "4444",
    role: "employee",
    responsibility: "Head Chef",
    modules: ["kds", "menu"],
    defaultModule: "kds",
    active: true,
    maxDiscountPercent: 0,
    canEditGst: false,
    avatarColor: "#9333EA",
  },
];

const f = (
  name: string,
  category: FoodItem["category"],
  image: string,
  cost: number,
  profit: number,
  gstPercent: number,
  prepTime: number,
  veg: boolean,
  spicy: FoodItem["spicy"],
  extra: Partial<FoodItem> = {}
): FoodItem => ({
  id: uid("food"),
  name,
  category,
  description: `${name} — prepared fresh in-house.`,
  image,
  cost,
  profit,
  price: cost + profit,
  autoPrice: true,
  gstPercent,
  prepTime,
  veg,
  spicy,
  available: true,
  availableToday: true,
  featured: false,
  recommended: false,
  stock: 50,
  ...extra,
});

export const SEED_FOOD: FoodItem[] = [
  f("Paneer Tikka", "Starters", "🧀", 90, 130, 5, 15, true, 2, { featured: true, recommended: true }),
  f("Chicken 65", "Starters", "🍗", 110, 160, 5, 14, false, 3, { recommended: true }),
  f("Veg Spring Roll", "Starters", "🥢", 60, 80, 5, 10, true, 1),
  f("Tomato Shorba", "Soups", "🍅", 40, 60, 5, 8, true, 1),
  f("Hot & Sour Soup", "Soups", "🍲", 50, 70, 5, 9, false, 2),
  f("Butter Chicken", "Main Course", "🍛", 160, 230, 5, 20, false, 2, { featured: true, recommended: true }),
  f("Paneer Butter Masala", "Main Course", "🍲", 120, 180, 5, 18, true, 2, { featured: true }),
  f("Dal Makhani", "Main Course", "🥘", 90, 120, 5, 22, true, 1, { recommended: true }),
  f("Chicken Biryani", "Biryani", "🍚", 150, 220, 5, 25, false, 2, { featured: true, recommended: true }),
  f("Veg Biryani", "Biryani", "🍚", 110, 150, 5, 22, true, 2),
  f("Mutton Biryani", "Biryani", "🍖", 220, 280, 5, 30, false, 3),
  f("Veg Hakka Noodles", "Chinese", "🍜", 80, 110, 5, 14, true, 1),
  f("Chilli Chicken", "Chinese", "🌶️", 130, 180, 5, 16, false, 3, { recommended: true }),
  f("Schezwan Fried Rice", "Chinese", "🍚", 90, 120, 5, 14, true, 2),
  f("Masala Dosa", "Indian", "🥞", 70, 100, 5, 12, true, 1, { recommended: true }),
  f("Chole Bhature", "Indian", "🫓", 80, 110, 5, 15, true, 2),
  f("Gulab Jamun", "Desserts", "🍮", 30, 50, 5, 5, true, 0),
  f("Gajar Halwa", "Desserts", "🍰", 40, 70, 5, 6, true, 0, { featured: true }),
  f("Masala Chai", "Drinks", "☕", 15, 25, 5, 5, true, 0),
  f("Fresh Lime Soda", "Drinks", "🥤", 20, 40, 12, 4, true, 0),
  f("Mango Lassi", "Drinks", "🥭", 35, 55, 12, 6, true, 0, { recommended: true }),
  f("Veg Burger", "Fast Food", "🍔", 60, 90, 5, 10, true, 1),
  f("French Fries", "Fast Food", "🍟", 40, 60, 5, 8, true, 1),
  f("Family Feast Combo", "Combos", "🍱", 480, 520, 5, 35, false, 2, { featured: true, recommended: true }),
];

export const SEED_TABLES: RestaurantTable[] = [
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `t_g${i + 1}`,
    name: `G${i + 1}`,
    seats: i % 2 === 0 ? 2 : 4,
    status: "available" as const,
    zone: "Ground Floor",
  })),
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `t_p${i + 1}`,
    name: `P${i + 1}`,
    seats: 6,
    status: "available" as const,
    zone: "Patio",
  })),
  ...Array.from({ length: 2 }, (_, i) => ({
    id: `t_v${i + 1}`,
    name: `VIP${i + 1}`,
    seats: 8,
    status: "available" as const,
    zone: "Private Dining",
  })),
];

/** Build a set of historical completed orders so the dashboard has data. */
export function buildSeedOrders(food: FoodItem[], now: number): Order[] {
  const orders: Order[] = [];
  let num = 1000;
  const employees = ["u_cashier", "u_owner", "u_manager"];
  const methods = ["cash", "upi", "card", "wallet"] as const;
  const DAY = 86400000;

  // 14 days of history, weighted toward lunch & dinner peaks
  for (let d = 13; d >= 0; d--) {
    const dayBase = now - d * DAY;
    const count = 8 + ((d * 7) % 9); // 8..16 orders/day, deterministic
    for (let i = 0; i < count; i++) {
      const hour = [12, 13, 13, 14, 19, 20, 20, 21][i % 8];
      const ts = new Date(dayBase).setHours(hour, (i * 7) % 60, 0, 0);
      const itemCount = 1 + ((d + i) % 4);
      const items = Array.from({ length: itemCount }, (_, k) => {
        const fi = food[(d * 3 + i * 5 + k * 2) % food.length];
        const qty = 1 + ((i + k) % 3);
        return {
          id: uid("oi"),
          foodId: fi.id,
          name: fi.name,
          price: fi.price,
          gstPercent: fi.gstPercent,
          qty,
          notes: "",
        };
      });
      const type = (d + i) % 3 === 0 ? "takeaway" : "dine-in";
      orders.push({
        id: uid("ord"),
        number: num++,
        type,
        tableId: type === "dine-in" ? SEED_TABLES[i % SEED_TABLES.length].id : undefined,
        token: type === "takeaway" ? 100 + i : undefined,
        employeeId: employees[i % employees.length],
        items,
        status: "completed",
        discountType: "percent",
        discountValue: i % 5 === 0 ? 10 : 0,
        gstEnabled: true,
        payments: [{ method: methods[i % methods.length], amount: 0 }],
        createdAt: ts,
        updatedAt: ts,
        priority: false,
      });
    }
  }
  return orders;
}
