"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  ClipboardList,
  ChefHat,
  Receipt,
  UtensilsCrossed,
  Soup,
  BarChart3,
  Archive,
  Settings,
  Menu as MenuIcon,
  X,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  LogOut,
  Search,
} from "lucide-react";
import { useData } from "@/lib/store";
import { useSession } from "@/lib/session";
import { useCurrentUser } from "@/lib/auth";
import { useMounted } from "@/lib/useMounted";
import { MODULE_MAP, ROLE_LABEL } from "@/lib/modules";
import type { ModuleKey } from "@/lib/types";
import { GlobalSearch } from "./GlobalSearch";

const ICONS: Record<ModuleKey, React.ElementType> = {
  dashboard: LayoutDashboard,
  orders: ClipboardList,
  kds: ChefHat,
  billing: Receipt,
  menu: UtensilsCrossed,
  food: Soup,
  reports: BarChart3,
  history: Archive,
  settings: Settings,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const mounted = useMounted();
  const router = useRouter();
  const pathname = usePathname();
  const user = useCurrentUser();
  const config = useData((s) => s.config);
  const { theme, toggleTheme, soundOn, toggleSound, logout } = useSession();
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);

  const moduleKey = pathname.split("/")[1] as ModuleKey;

  useEffect(() => {
    if (mounted && !user) router.replace("/");
  }, [mounted, user, router]);

  useEffect(() => {
    setDrawer(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!mounted || !user) return null;

  const myModules = user.modules.map((k) => MODULE_MAP[k]).filter(Boolean);
  const hasAccess = user.modules.includes(moduleKey);

  const renderNav = (scope: string) => (
    <nav className="flex flex-col gap-1">
      {myModules.map((m) => {
        const Icon = ICONS[m.key];
        const active = moduleKey === m.key;
        return (
          <Link
            key={m.key}
            href={`/${m.key}`}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "text-white"
                : "text-muted hover:text-fg hover:bg-elevated"
            }`}
          >
            {active && (
              <motion.span
                layoutId={`nav-active-${scope}`}
                className="absolute inset-0 -z-10 rounded-xl bg-brand-gradient shadow-glow"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <Icon size={18} />
            <span>{m.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const Brand = (
    <div className="flex items-center gap-3 px-1">
      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-gradient text-2xl shadow-glow">
        {config.logo}
      </div>
      <div className="leading-tight">
        <p className="font-display text-lg font-extrabold">{config.name}</p>
        <p className="font-accent italic text-xs text-muted">{config.tagline}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col gap-6 border-r border-border bg-surface px-4 py-6 sticky top-0 h-screen">
        {Brand}
        <div className="flex-1 overflow-y-auto">{renderNav("desktop")}</div>
        <UserCard />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-6 bg-surface px-4 py-6 lg:hidden"
            >
              <div className="flex items-center justify-between">
                {Brand}
                <button onClick={() => setDrawer(false)} className="btn-ghost !px-2">
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{renderNav("mobile")}</div>
              <UserCard />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 glass border-b border-border">
          <div className="flex items-center gap-3 px-4 sm:px-6 h-16">
            <button
              onClick={() => setDrawer(true)}
              className="btn-ghost !px-2 lg:hidden"
              aria-label="Open menu"
            >
              <MenuIcon size={18} />
            </button>
            <button
              onClick={() => setSearch(true)}
              className="flex min-w-0 flex-1 max-w-md items-center gap-2 rounded-xl border border-border bg-elevated px-3 py-2 text-sm text-muted transition hover:border-brand"
            >
              <Search size={16} className="shrink-0" />
              <span className="truncate">
                <span className="hidden sm:inline">Search orders, food, tables…</span>
                <span className="sm:hidden">Search…</span>
              </span>
              <kbd className="ml-auto hidden sm:inline shrink-0 rounded bg-surface px-1.5 py-0.5 text-[10px] border border-border">
                Ctrl K
              </kbd>
            </button>
            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <button onClick={toggleSound} className="btn-ghost !px-2" aria-label="Sound">
                {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
              <button onClick={toggleTheme} className="btn-ghost !px-2" aria-label="Theme">
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                onClick={() => {
                  logout();
                  router.replace("/");
                }}
                className="btn-ghost !px-2"
                aria-label="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {hasAccess ? (
            children
          ) : (
            <div className="grid place-items-center py-32 text-center">
              <div>
                <div className="text-5xl mb-3">🔒</div>
                <p className="font-semibold text-lg">No access to this module</p>
                <p className="text-sm text-muted mt-1">
                  Ask the owner to grant <b>{MODULE_MAP[moduleKey]?.label ?? moduleKey}</b> in Settings.
                </p>
                <Link href={`/${user.defaultModule}`} className="btn-brand mt-5 inline-flex">
                  Go to {MODULE_MAP[user.defaultModule]?.label}
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>

      <AnimatePresence>
        {search && <GlobalSearch onClose={() => setSearch(false)} />}
      </AnimatePresence>
    </div>
  );
}

function UserCard() {
  const user = useCurrentUser();
  if (!user) return null;
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-elevated p-3">
      <span
        className="grid h-10 w-10 place-items-center rounded-xl font-bold text-white"
        style={{ background: user.avatarColor }}
      >
        {user.name[0]}
      </span>
      <div className="min-w-0 leading-tight">
        <p className="truncate font-semibold text-sm">{user.name}</p>
        <p className="truncate text-[11px] text-muted">
          {ROLE_LABEL[user.role]} · {user.responsibility}
        </p>
      </div>
    </div>
  );
}
