"use client";

import { useEffect } from "react";
import { useSession } from "@/lib/session";

export function ThemeWatcher() {
  const theme = useSession((s) => s.theme);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);
  return null;
}
