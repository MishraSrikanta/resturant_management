# 🍛 Saffron & Smoke — Restaurant Management System (POS)

A high-performance, **offline-first** Restaurant POS & management system with a premium,
animated UI, light/dark glassmorphism themes, and **admin-configurable role/permission-based
module access**. Built frontend-first so it runs immediately with zero backend or database
install — all data persists locally in the browser.

---

## ✨ What's built (Phase 1 — runnable now)

| Module | Highlights |
|---|---|
| **Auth + RBAC** | Profile + PIN login. Each login has a role, a *responsibility*, a set of **module authorities**, and a **default module** that opens first. The owner configures all of this in Settings. |
| **Dashboard** | 12 animated KPI cards + Daily Sales, Category, Payment-method & Employee-performance charts. |
| **Menu (2D)** | **Grid**, **List** (category expand/collapse) and **Showcase** (one-dish-per-page, swipe + ← → keys, fullscreen). Veg/spicy badges, favorites, availability. |
| **Food Management** | Full CRUD with **profit calculator** (cost + profit → auto/manual selling price), GST %, prep time, veg, spice, featured/recommended, daily availability. |
| **Orders** | Visual **dine-in table layout** (available/occupied/reserved/cleaning), **takeaway token** system, live active-order board. Order editor: add/qty/notes, item notes, discount (capped per role), GST toggle, **move table**, priority flag, full **status workflow**. |
| **KDS** | Kitchen-only board with new-order **blink**, queue/preparing/ready columns, prep-time estimates, big touch targets. |
| **Billing** | Available only at *Payment Pending*. Thermal (58/80mm) + A4 receipt preview, QR block, print / PDF, payment methods (cash/UPI/card/wallet/mixed), one-tap complete → frees table / closes token. |
| **Reports** | Date-range summaries (revenue, profit, GST, discount, dine-in/takeaway) + charts + **CSV/Excel export** + print-to-PDF. |
| **History** | Completed orders archived **by month**, searchable, view + per-month CSV export. |
| **Settings** | Manage logins & **per-user module permissions**, discount caps, GST-edit rights, default module, plus restaurant profile (name, GST no., logo, thank-you message). |

Themes switch instantly (light glassmorphism ↔ premium dark/neon) with smooth transitions.
Fully responsive — desktop sidebar collapses to a mobile drawer; layouts reflow for tablet/phone.

## 🚀 Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

**Demo logins** (PIN shown on screen): Owner `1111` · Manager `2222` · Cashier `3333` · Chef `4444`.
Notice each lands on a *different* default module and sees only its permitted sidebar entries.

## 🧱 Tech & architecture

- **Next.js 14 (App Router) · TypeScript · Tailwind · Framer Motion · Zustand · Recharts**
- **Offline-first:** all state lives in Zustand stores persisted to `localStorage`
  (`lib/store.ts` = data, `lib/session.ts` = auth/theme). Swapping in the planned
  Node/Express + MongoDB backend means replacing the store actions behind the same interface —
  the UI doesn't change.
- `lib/` — `types` (domain models), `modules` (module registry + role defaults),
  `analytics`, `totals` (GST/discount math), `seed`, `export`, `auth` (permission hooks).
- `app/(shell)/*` — authenticated routes wrapped by `AppShell` (sidebar filtered by the user's
  granted modules; per-route access guard; global Ctrl-K search).

## 🗺️ Roadmap (designed-for, not yet wired)

These were intentionally deferred and have clean seams to add later:

- **Backend:** Node/Express + **local MongoDB**, JWT, then sync layer.
- **3D Premium Menu** (separate module): interactive models, lighting, steam/particle effects, themes.
- **Monthly auto-backup**: Excel generation + email to owner on the 1st + archive/purge of active DB.
- Thermal-printer hardware integration, low-stock/inventory, customer loyalty, online & QR-table
  ordering, AI forecasting/recommendations, multi-branch, payroll/attendance, WhatsApp/SMS.

> Phase 1 deliberately prioritises a polished, end-to-end **runnable** experience over a
> half-wired full stack. The data layer is abstracted so the backend slots in without UI rewrites.
