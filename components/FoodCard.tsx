"use client";

import { motion } from "framer-motion";
import { Heart, Star, Clock } from "lucide-react";
import type { FoodItem } from "@/lib/types";
import { currency } from "@/lib/format";
import { VegBadge, SpicyBadge } from "./ui";

export function FoodCard({
  item,
  favorite,
  onFavorite,
  onClick,
  index = 0,
}: {
  item: FoodItem;
  favorite?: boolean;
  onFavorite?: () => void;
  onClick?: () => void;
  index?: number;
}) {
  const unavailable = !item.available || !item.availableToday;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.3) }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className={`card group relative cursor-pointer overflow-hidden p-3 ${
        unavailable ? "opacity-70" : ""
      }`}
    >
      <div className="relative grid aspect-[4/3] place-items-center rounded-xl bg-brand-soft text-6xl">
        <span className="transition group-hover:scale-110">{item.image}</span>
        <div className="absolute left-2 top-2 flex gap-1.5">
          <VegBadge veg={item.veg} />
          {item.featured && (
            <span className="chip bg-brand text-white !px-2 !py-0.5">
              <Star size={11} /> Featured
            </span>
          )}
        </div>
        {onFavorite && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onFavorite();
            }}
            className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-surface/80 backdrop-blur"
          >
            <Heart
              size={16}
              className={favorite ? "fill-danger text-danger" : "text-muted"}
            />
          </button>
        )}
        {unavailable && (
          <span className="absolute inset-x-0 bottom-0 bg-danger/90 py-1 text-center text-xs font-semibold text-white">
            Unavailable
          </span>
        )}
      </div>

      <div className="mt-3 px-1 pb-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-tight">{item.name}</h3>
          <SpicyBadge level={item.spicy} />
        </div>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted">{item.category}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-display text-lg font-bold text-brand">
            {currency(item.price)}
          </span>
          <span className="flex items-center gap-1 text-xs text-muted">
            <Clock size={12} /> {item.prepTime}m
          </span>
        </div>
      </div>
    </motion.div>
  );
}
