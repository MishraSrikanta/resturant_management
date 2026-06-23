"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid,
  List,
  Sparkles,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from "lucide-react";
import { useData } from "@/lib/store";
import { useSession } from "@/lib/session";
import { useMounted } from "@/lib/useMounted";
import { FoodCard } from "@/components/FoodCard";
import { PageHeader, VegBadge, SpicyBadge, EmptyState } from "@/components/ui";
import { currency } from "@/lib/format";
import type { FoodCategory } from "@/lib/types";

const CATEGORIES: FoodCategory[] = [
  "Starters",
  "Soups",
  "Main Course",
  "Biryani",
  "Chinese",
  "Indian",
  "Desserts",
  "Drinks",
  "Fast Food",
  "Combos",
];

export default function MenuPage() {
  const mounted = useMounted();
  const food = useData((s) => s.food);
  const { menuView, setMenuView } = useSession();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<FoodCategory | "All">("All");
  const [favs, setFavs] = useState<Set<string>>(new Set());

  const filtered = useMemo(
    () =>
      food.filter(
        (f) =>
          (cat === "All" || f.category === cat) &&
          f.name.toLowerCase().includes(query.toLowerCase())
      ),
    [food, cat, query]
  );

  if (!mounted) return null;

  const toggleFav = (id: string) =>
    setFavs((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  return (
    <div>
      <PageHeader
        title="Menu"
        subtitle="Standard 2D menu — grid, list & showcase views"
        actions={
          <div className="flex rounded-xl border border-border bg-elevated p-1">
            {([
              ["grid", LayoutGrid],
              ["list", List],
              ["showcase", Sparkles],
            ] as const).map(([v, Icon]) => (
              <button
                key={v}
                onClick={() => setMenuView(v)}
                className={`grid h-9 w-9 place-items-center rounded-lg transition ${
                  menuView === v ? "bg-brand-gradient text-white" : "text-muted"
                }`}
                aria-label={v}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
        }
      />

      {menuView !== "showcase" && (
        <div className="mb-4 space-y-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dishes…"
            className="input max-w-sm"
          />
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {(["All", ...CATEGORIES] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`chip shrink-0 border transition ${
                  cat === c
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-elevated text-muted hover:text-fg"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {menuView === "grid" && (
        <motion.div
          layout
          className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
        >
          {filtered.map((item, i) => (
            <FoodCard
              key={item.id}
              item={item}
              index={i}
              favorite={favs.has(item.id)}
              onFavorite={() => toggleFav(item.id)}
            />
          ))}
        </motion.div>
      )}

      {menuView === "list" && <ListView query={query} />}

      {menuView === "showcase" && <Showcase items={food.filter((f) => f.available && f.availableToday)} />}

      {menuView !== "showcase" && filtered.length === 0 && (
        <EmptyState icon="🍽️" title="No dishes found" hint="Try a different search or category." />
      )}
    </div>
  );
}

function ListView({ query }: { query: string }) {
  const food = useData((s) => s.food);
  const [open, setOpen] = useState<Set<string>>(new Set(["Starters"]));

  const grouped = useMemo(() => {
    const map = new Map<string, typeof food>();
    for (const cat of CATEGORIES) {
      const items = food.filter(
        (f) => f.category === cat && f.name.toLowerCase().includes(query.toLowerCase())
      );
      if (items.length) map.set(cat, items);
    }
    return map;
  }, [food, query]);

  const toggle = (cat: string) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(cat) ? n.delete(cat) : n.add(cat);
      return n;
    });

  return (
    <div className="space-y-3">
      {[...grouped.entries()].map(([cat, items]) => {
        const isOpen = open.has(cat);
        return (
          <div key={cat} className="card overflow-hidden">
            <button
              onClick={() => toggle(cat)}
              className="flex w-full items-center justify-between px-5 py-4"
            >
              <span className="flex items-center gap-3">
                <span className="font-display text-lg font-bold">{cat}</span>
                <span className="chip bg-brand-soft text-brand">{items.length}</span>
              </span>
              <motion.span animate={{ rotate: isOpen ? 180 : 0 }}>
                <ChevronDown size={18} />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="divide-y divide-border border-t border-border">
                    {items.map((f) => {
                      const off = !f.available || !f.availableToday;
                      return (
                        <div key={f.id} className="flex items-center gap-3 px-5 py-3">
                          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-2xl">
                            {f.image}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <VegBadge veg={f.veg} />
                              <span className="font-medium">{f.name}</span>
                              <SpicyBadge level={f.spicy} />
                              {off && (
                                <span className="chip bg-danger/15 text-danger">Unavailable</span>
                              )}
                            </div>
                            <p className="line-clamp-1 text-xs text-muted">{f.description}</p>
                          </div>
                          <span className="font-display font-bold text-brand">
                            {currency(f.price)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function Showcase({ items }: { items: ReturnType<typeof useData.getState>["food"] }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const item = items[i];

  const go = (d: number) => {
    setDir(d);
    setI((p) => (p + d + items.length) % items.length);
  };

  if (!item) return <EmptyState icon="🍽️" title="No available dishes" />;

  return (
    <div
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className="relative outline-none"
    >
      <div className="relative grid min-h-[60vh] place-items-center overflow-hidden rounded-3xl bg-brand-gradient p-6 text-white">
        <button
          onClick={() => document.querySelector(".showcase-wrap")?.requestFullscreen?.()}
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/20 backdrop-blur"
        >
          <Maximize2 size={18} />
        </button>
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={item.id}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 80, rotateY: d * 30 }),
              center: { opacity: 1, x: 0, rotateY: 0 },
              exit: (d: number) => ({ opacity: 0, x: d * -80 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -80) go(1);
              if (info.offset.x > 80) go(-1);
            }}
            className="text-center"
          >
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="text-[8rem] leading-none drop-shadow-2xl sm:text-[12rem]"
            >
              {item.image}
            </motion.div>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-5xl">{item.name}</h2>
            <p className="mx-auto mt-3 max-w-md text-white/90">{item.description}</p>
            <div className="mt-5 inline-flex items-center gap-3 rounded-full bg-white/20 px-6 py-3 backdrop-blur">
              <VegBadge veg={item.veg} size="md" />
              <span className="text-2xl font-bold">{currency(item.price)}</span>
              <SpicyBadge level={item.spicy} />
            </div>
          </motion.div>
        </AnimatePresence>

        <button
          onClick={() => go(-1)}
          className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/20 backdrop-blur"
        >
          <ChevronLeft size={22} />
        </button>
        <button
          onClick={() => go(1)}
          className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/20 backdrop-blur"
        >
          <ChevronRight size={22} />
        </button>
      </div>
      <div className="mt-4 flex justify-center gap-1.5">
        {items.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setDir(idx > i ? 1 : -1);
              setI(idx);
            }}
            className={`h-2 rounded-full transition-all ${
              idx === i ? "w-6 bg-brand" : "w-2 bg-border"
            }`}
          />
        ))}
      </div>
      <p className="mt-2 text-center text-xs text-muted">
        Swipe / use ← → keys · {i + 1} of {items.length}
      </p>
    </div>
  );
}
