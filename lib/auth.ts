"use client";

import { useData } from "./store";
import { useSession } from "./session";
import type { ModuleKey, User } from "./types";

export function useCurrentUser(): User | null {
  const id = useSession((s) => s.currentUserId);
  const users = useData((s) => s.users);
  return users.find((u) => u.id === id) ?? null;
}

export function useCan() {
  const user = useCurrentUser();
  return {
    user,
    has: (m: ModuleKey) => !!user && user.modules.includes(m),
    isOwner: user?.role === "owner",
    isManager: user?.role === "manager",
    canEditGst: !!user?.canEditGst,
    maxDiscount: user?.maxDiscountPercent ?? 0,
  };
}

export function useUserName() {
  const users = useData((s) => s.users);
  return (id: string) => users.find((u) => u.id === id)?.name ?? "Unknown";
}
