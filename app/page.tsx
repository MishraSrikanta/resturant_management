"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Delete, Moon, Sun } from "lucide-react";
import { useData } from "@/lib/store";
import { useSession } from "@/lib/session";
import { useMounted } from "@/lib/useMounted";
import { ROLE_LABEL } from "@/lib/modules";
import type { User } from "@/lib/types";

export default function LoginPage() {
  const mounted = useMounted();
  const router = useRouter();
  const users = useData((s) => s.users);
  const config = useData((s) => s.config);
  const { currentUserId, login, theme, toggleTheme } = useSession();

  const [selected, setSelected] = useState<User | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (mounted && currentUserId) {
      const u = users.find((x) => x.id === currentUserId);
      if (u) router.replace(`/${u.defaultModule}`);
    }
  }, [mounted, currentUserId, users, router]);

  if (!mounted) return null;

  const submit = (value: string) => {
    if (!selected) return;
    if (value === selected.pin) {
      login(selected.id);
      router.replace(`/${selected.defaultModule}`);
    } else {
      setError(true);
      setTimeout(() => {
        setError(false);
        setPin("");
      }, 600);
    }
  };

  const press = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 4) setTimeout(() => submit(next), 150);
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-4">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-brand/30 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-accent/25 blur-3xl" />
      </div>

      <button
        onClick={toggleTheme}
        className="absolute top-5 right-5 btn-ghost !px-3"
        aria-label="Toggle theme"
      >
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass w-full max-w-md rounded-3xl p-8 shadow-soft"
      >
        <div className="text-center mb-7">
          <div className="text-5xl mb-2">{config.logo}</div>
          <h1 className="font-display text-3xl font-extrabold">{config.name}</h1>
          <p className="font-accent italic text-base text-muted">{config.tagline}</p>
        </div>

        <AnimatePresence mode="wait">
          {!selected ? (
            <motion.div
              key="users"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2"
            >
              <p className="label text-center mb-3">Select your profile</p>
              {users
                .filter((u) => u.active)
                .map((u) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      setSelected(u);
                      setPin("");
                    }}
                    className="w-full flex items-center gap-3 rounded-2xl border border-border bg-elevated p-3 text-left transition hover:border-brand hover:shadow-soft"
                  >
                    <span
                      className="grid h-11 w-11 place-items-center rounded-xl font-bold text-white"
                      style={{ background: u.avatarColor }}
                    >
                      {u.name[0]}
                    </span>
                    <span className="flex-1">
                      <span className="block font-semibold leading-tight">
                        {u.name}
                      </span>
                      <span className="block text-xs text-muted">
                        {ROLE_LABEL[u.role]} · {u.responsibility}
                      </span>
                    </span>
                  </button>
                ))}
            </motion.div>
          ) : (
            <motion.div
              key="pin"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="text-center mb-4">
                <p className="font-semibold">{selected.name}</p>
                <p className="text-xs text-muted">Enter your 4-digit PIN</p>
              </div>

              <motion.div
                animate={error ? { x: [0, -10, 10, -8, 8, 0] } : {}}
                className="flex justify-center gap-3 mb-6"
              >
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`h-3.5 w-3.5 rounded-full transition ${
                      error
                        ? "bg-danger"
                        : i < pin.length
                        ? "bg-brand"
                        : "bg-border"
                    }`}
                  />
                ))}
              </motion.div>

              <div className="grid grid-cols-3 gap-2.5">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                  <button
                    key={d}
                    onClick={() => press(d)}
                    className="btn-ghost h-14 text-lg font-semibold"
                  >
                    {d}
                  </button>
                ))}
                <button
                  onClick={() => setSelected(null)}
                  className="btn-ghost h-14 text-xs"
                >
                  Back
                </button>
                <button onClick={() => press("0")} className="btn-ghost h-14 text-lg font-semibold">
                  0
                </button>
                <button
                  onClick={() => setPin((p) => p.slice(0, -1))}
                  className="btn-ghost h-14"
                >
                  <Delete size={18} />
                </button>
              </div>
              <p className="text-center text-[11px] text-muted mt-4">
                Demo PIN: {selected.pin}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
