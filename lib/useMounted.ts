"use client";

import { useEffect, useState } from "react";

/** Guards against hydration mismatches from persisted (localStorage) stores. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
