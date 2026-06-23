"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, Shield, Store, RotateCcw } from "lucide-react";
import { useData } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import { useCurrentUser } from "@/lib/auth";
import { MODULES, ROLE_DEFAULT_MODULES, ROLE_LABEL } from "@/lib/modules";
import { PageHeader, Toggle, EmptyState } from "@/components/ui";
import { uid } from "@/lib/format";
import type { ModuleKey, Role, User } from "@/lib/types";

const COLORS = ["#C75930", "#107A57", "#2563EB", "#9333EA", "#D97706", "#0891B2", "#DB2777"];

const blankUser = (): User => ({
  id: uid("u"),
  name: "",
  pin: "0000",
  role: "employee",
  responsibility: "",
  modules: [...ROLE_DEFAULT_MODULES.employee],
  defaultModule: "orders",
  active: true,
  maxDiscountPercent: 10,
  canEditGst: false,
  avatarColor: COLORS[2],
});

export default function SettingsPage() {
  const mounted = useMounted();
  const me = useCurrentUser();
  const { users, upsertUser, deleteUser, config, updateConfig, resetDemo } = useData();
  const [tab, setTab] = useState<"users" | "restaurant">("users");
  const [editing, setEditing] = useState<User | null>(null);

  if (!mounted) return null;

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Team access, permissions & restaurant profile"
        actions={
          <button
            onClick={() => confirm("Reset all demo data to defaults?") && resetDemo()}
            className="btn-ghost"
          >
            <RotateCcw size={15} /> Reset demo
          </button>
        }
      />

      <div className="mb-5 flex gap-2">
        <TabBtn active={tab === "users"} onClick={() => setTab("users")} icon={<Shield size={15} />}>
          Users & Permissions
        </TabBtn>
        <TabBtn active={tab === "restaurant"} onClick={() => setTab("restaurant")} icon={<Store size={15} />}>
          Restaurant
        </TabBtn>
      </div>

      {tab === "users" && (
        <div>
          <button onClick={() => setEditing(blankUser())} className="btn-brand mb-4">
            <Plus size={16} /> Add Login
          </button>
          <div className="grid gap-3 md:grid-cols-2">
            {users.map((u) => (
              <motion.div key={u.id} layout className="card p-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl font-bold text-white" style={{ background: u.avatarColor }}>
                    {u.name[0] || "?"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{u.name}</p>
                      <span className="chip bg-brand-soft text-brand">{ROLE_LABEL[u.role]}</span>
                      {!u.active && <span className="chip bg-danger/15 text-danger">Disabled</span>}
                    </div>
                    <p className="text-xs text-muted">{u.responsibility}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setEditing(u)} className="btn-ghost !px-2 !py-1.5"><Pencil size={14} /></button>
                    {u.id !== me?.id && (
                      <button onClick={() => confirm(`Delete ${u.name}?`) && deleteUser(u.id)} className="btn-ghost !px-2 !py-1.5 text-danger"><Trash2 size={14} /></button>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {u.modules.map((m) => (
                    <span key={m} className={`chip ${m === u.defaultModule ? "bg-brand text-white" : "bg-elevated text-muted"}`}>
                      {MODULES.find((x) => x.key === m)?.label}
                      {m === u.defaultModule && " ★"}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {tab === "restaurant" && (
        <div className="card max-w-2xl p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Restaurant Name" value={config.name} onChange={(v) => updateConfig({ name: v })} />
            <Field label="Tagline" value={config.tagline} onChange={(v) => updateConfig({ tagline: v })} />
            <Field label="Phone" value={config.phone} onChange={(v) => updateConfig({ phone: v })} />
            <Field label="GST Number" value={config.gstNumber} onChange={(v) => updateConfig({ gstNumber: v })} />
            <div className="sm:col-span-2">
              <Field label="Address" value={config.address} onChange={(v) => updateConfig({ address: v })} />
            </div>
            <Field label="Currency Symbol" value={config.currency} onChange={(v) => updateConfig({ currency: v })} />
            <div>
              <label className="label">Default GST %</label>
              <input type="number" className="input" value={config.defaultGstPercent} onChange={(e) => updateConfig({ defaultGstPercent: +e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Field label="Thank You Message" value={config.thankYouMessage} onChange={(v) => updateConfig({ thankYouMessage: v })} />
            </div>
          </div>
          <p className="mt-4 text-xs text-muted">Changes save automatically to local storage.</p>
        </div>
      )}

      <AnimatePresence>
        {editing && (
          <UserForm
            initial={editing}
            onClose={() => setEditing(null)}
            onSave={(u) => {
              upsertUser(u);
              setEditing(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function UserForm({ initial, onClose, onSave }: { initial: User; onClose: () => void; onSave: (u: User) => void }) {
  const [u, setU] = useState<User>(initial);
  const set = (patch: Partial<User>) => setU((p) => ({ ...p, ...patch }));

  const toggleModule = (key: ModuleKey) => {
    const has = u.modules.includes(key);
    let modules = has ? u.modules.filter((m) => m !== key) : [...u.modules, key];
    let defaultModule = u.defaultModule;
    if (!modules.includes(defaultModule)) defaultModule = modules[0] ?? "orders";
    set({ modules, defaultModule });
  };

  const applyRoleDefaults = (role: Role) => {
    const modules = [...ROLE_DEFAULT_MODULES[role]];
    set({ role, modules, defaultModule: modules.includes(u.defaultModule) ? u.defaultModule : modules[0] });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-surface p-6 shadow-soft"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{initial.name ? "Edit Login" : "Add Login"}</h2>
          <button onClick={onClose} className="btn-ghost !px-2"><X size={18} /></button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" value={u.name} onChange={(v) => set({ name: v })} />
          <Field label="Responsibility" value={u.responsibility} onChange={(v) => set({ responsibility: v })} />
          <div>
            <label className="label">Role</label>
            <select className="input" value={u.role} onChange={(e) => applyRoleDefaults(e.target.value as Role)}>
              <option value="owner">Owner</option>
              <option value="manager">Manager</option>
              <option value="employee">Employee</option>
            </select>
          </div>
          <div>
            <label className="label">Login PIN (4 digits)</label>
            <input className="input" maxLength={4} value={u.pin} onChange={(e) => set({ pin: e.target.value.replace(/\D/g, "") })} />
          </div>

          <div>
            <label className="label">Max Discount %</label>
            <input type="number" className="input" value={u.maxDiscountPercent} onChange={(e) => set({ maxDiscountPercent: +e.target.value })} />
          </div>
          <div>
            <label className="label">Avatar Colour</label>
            <div className="flex gap-2 pt-1.5">
              {COLORS.map((c) => (
                <button key={c} onClick={() => set({ avatarColor: c })} className={`h-7 w-7 rounded-full ${u.avatarColor === c ? "ring-2 ring-offset-2 ring-offset-surface ring-fg" : ""}`} style={{ background: c }} />
              ))}
            </div>
          </div>

          {/* Module authority */}
          <div className="sm:col-span-2">
            <label className="label">Module Authority — pick what this login can open</label>
            <div className="grid gap-2 sm:grid-cols-2">
              {MODULES.map((m) => {
                const granted = u.modules.includes(m.key);
                const allowedForRole = m.allowedRoles.includes(u.role);
                return (
                  <div
                    key={m.key}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 ${
                      granted ? "border-brand bg-brand-soft" : "border-border bg-elevated"
                    } ${!allowedForRole ? "opacity-50" : ""}`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{m.label}</p>
                      <p className="truncate text-[11px] text-muted">{m.description}</p>
                    </div>
                    <Toggle checked={granted} onChange={() => toggleModule(m.key)} disabled={!allowedForRole} />
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="label">Default Module (opens first on login)</label>
            <select className="input" value={u.defaultModule} onChange={(e) => set({ defaultModule: e.target.value as ModuleKey })}>
              {u.modules.map((m) => (
                <option key={m} value={m}>{MODULES.find((x) => x.key === m)?.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-4 pb-1">
            <label className="flex items-center gap-2 text-sm font-medium">
              <Toggle checked={u.canEditGst} onChange={(v) => set({ canEditGst: v })} /> Can edit GST
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <Toggle checked={u.active} onChange={(v) => set({ active: v })} /> Active
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={() => u.name.trim() && u.modules.length && onSave(u)} disabled={!u.name.trim() || !u.modules.length} className="btn-brand">
            Save Login
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function TabBtn({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`chip border px-4 py-2 ${active ? "border-brand bg-brand text-white" : "border-border bg-elevated text-muted"}`}>
      {icon} {children}
    </button>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="input" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
