import type { ModuleKey, ModuleMeta, Role } from "./types";

export const MODULES: ModuleMeta[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    description: "KPIs, sales analytics and live metrics",
    allowedRoles: ["owner", "manager"],
  },
  {
    key: "orders",
    label: "Orders",
    description: "Take dine-in & takeaway orders, manage workflow",
    allowedRoles: ["owner", "manager", "employee"],
  },
  {
    key: "kds",
    label: "Kitchen Display",
    description: "Kitchen-only ticket screen",
    allowedRoles: ["owner", "manager", "employee"],
  },
  {
    key: "billing",
    label: "Billing",
    description: "Generate bills, payments and receipts",
    allowedRoles: ["owner", "manager", "employee"],
  },
  {
    key: "menu",
    label: "Menu",
    description: "Browse menu in grid, list and showcase views",
    allowedRoles: ["owner", "manager", "employee"],
  },
  {
    key: "food",
    label: "Food Management",
    description: "Add/edit dishes, pricing, profit and GST",
    allowedRoles: ["owner", "manager"],
  },
  {
    key: "reports",
    label: "Reports",
    description: "Sales, profit, GST and performance reports",
    allowedRoles: ["owner", "manager"],
  },
  {
    key: "history",
    label: "History",
    description: "Archived monthly reports and order history",
    allowedRoles: ["owner", "manager"],
  },
  {
    key: "settings",
    label: "Settings",
    description: "Users, permissions and restaurant config",
    allowedRoles: ["owner"],
  },
];

export const MODULE_MAP: Record<ModuleKey, ModuleMeta> = Object.fromEntries(
  MODULES.map((m) => [m.key, m])
) as Record<ModuleKey, ModuleMeta>;

/** Default module grant per role (admin can override per user). */
export const ROLE_DEFAULT_MODULES: Record<Role, ModuleKey[]> = {
  owner: MODULES.map((m) => m.key),
  manager: ["dashboard", "orders", "kds", "billing", "menu", "food", "reports", "history"],
  employee: ["orders", "kds", "billing", "menu"],
};

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  manager: "Manager",
  employee: "Employee",
};
