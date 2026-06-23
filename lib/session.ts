"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "light" | "dark";
type ViewMode = "grid" | "list" | "showcase";

interface SessionState {
  currentUserId: string | null;
  theme: Theme;
  menuView: ViewMode;
  soundOn: boolean;
  login: (userId: string) => void;
  logout: () => void;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setMenuView: (v: ViewMode) => void;
  toggleSound: () => void;
}

export const useSession = create<SessionState>()(
  persist(
    (set, get) => ({
      currentUserId: null,
      theme: "light",
      menuView: "grid",
      soundOn: true,
      login: (userId) => set({ currentUserId: userId }),
      logout: () => set({ currentUserId: null }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set({ theme: get().theme === "light" ? "dark" : "light" }),
      setMenuView: (menuView) => set({ menuView }),
      toggleSound: () => set({ soundOn: !get().soundOn }),
    }),
    { name: "gourmet-pos-session" }
  )
);
