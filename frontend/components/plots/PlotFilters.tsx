"use client";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { PlotFilters, PlotStatus, PlotType } from "@/types";
import { PLOT_TYPE_META } from "@/lib/utils";

const STATUSES: { value: PlotStatus | ""; label: string }[] = [
  { value: "",                   label: "All Status"        },
  { value: "AVAILABLE",          label: "Available"         },
  { value: "RESERVED",           label: "Reserved"          },
  { value: "UNDER_NEGOTIATION",  label: "Under Negotiation" },
  { value: "SOLD",               label: "Sold"              },
];

const PLOT_TYPES: { value: PlotType | ""; label: string }[] = [
  { value: "", label: "All Types" },
  ...Object.entries(PLOT_TYPE_META).map(([value, meta]) => ({
    value: value as PlotType,
    label: `${meta.emoji} ${meta.label}`,
  })),
];

interface Props {
  filters: PlotFilters;
  onChange: (f: PlotFilters) => void;
}

export function PlotFiltersBar({ filters, onChange }: Props) {
  const [open, setOpen] = useState(false);

  const set = (key: keyof PlotFilters, value: string | number) =>
    onChange({ ...filters, [key]: value });
  const clear = () => onChange({});
  const hasFilters = Object.values(filters).some((v) => v !== "" && v !== undefined);

  return (
    <div className="mb-6">
      <div className="flex gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input
            type="text"
            placeholder="Search plots…"
            value={filters.search ?? ""}
            onChange={(e) => set("search", e.target.value)}
            className="input-base pl-9 h-10 text-sm"
          />
        </div>

        {/* Quick type pills */}
        <div className="flex gap-1.5 flex-wrap">
          {PLOT_TYPES.slice(1).map((t) => (
            <button
              key={t.value}
              onClick={() => set("plotType", filters.plotType === t.value ? "" : (t.value as string))}
              className="px-3 py-1.5 rounded-lg text-xs transition-colors"
              style={{
                background: filters.plotType === t.value
                  ? PLOT_TYPE_META[t.value as PlotType]?.bg ?? "rgba(255,255,255,0.08)"
                  : "rgba(255,255,255,0.04)",
                color: filters.plotType === t.value
                  ? PLOT_TYPE_META[t.value as PlotType]?.color ?? "var(--text-primary)"
                  : "var(--text-secondary)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Filter toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors"
          style={{
            background: open ? "rgba(217,114,28,0.15)" : "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            color: open ? "var(--color-brand-300)" : "var(--text-secondary)",
          }}
        >
          <SlidersHorizontal size={14} /> Filters
        </button>

        {hasFilters && (
          <button onClick={clear} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs"
            style={{ background: "rgba(248,113,113,0.1)", color: "#f87171" }}>
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {open && (
        <div className="glass rounded-xl p-4 mt-3 grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--text-muted)" }}>City</label>
            <input className="input-base h-9 text-sm" placeholder="e.g. Hyderabad" value={filters.city ?? ""} onChange={(e) => set("city", e.target.value)} />
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--text-muted)" }}>Locality</label>
            <input className="input-base h-9 text-sm" placeholder="e.g. Gachibowli" value={filters.locality ?? ""} onChange={(e) => set("locality", e.target.value)} />
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--text-muted)" }}>Status</label>
            <select className="input-base h-9 text-sm" value={filters.status ?? ""} onChange={(e) => set("status", e.target.value)}>
              {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--text-muted)" }}>Type</label>
            <select className="input-base h-9 text-sm" value={filters.plotType ?? ""} onChange={(e) => set("plotType", e.target.value)}>
              {PLOT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--text-muted)" }}>Min Size (sqft)</label>
            <input type="number" className="input-base h-9 text-sm" placeholder="e.g. 1000" value={filters.minSize ?? ""} onChange={(e) => set("minSize", Number(e.target.value))} />
          </div>
        </div>
      )}
    </div>
  );
}
