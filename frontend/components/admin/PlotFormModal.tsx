"use client";
import { useState, useEffect } from "react";
import { X } from "lucide-react";
import type { Plot, CreatePlotPayload, PlotStatus, PlotType } from "@/types";
import { createPlot, updatePlot } from "@/lib/services/plots";
import { PLOT_TYPE_META } from "@/lib/utils";
import toast from "react-hot-toast";

const STATUSES: PlotStatus[] = ["AVAILABLE", "RESERVED", "UNDER_NEGOTIATION", "SOLD"];
const PLOT_TYPES: PlotType[]  = ["RESIDENTIAL","COMMERCIAL","OFFICE","INDUSTRIAL","AGRICULTURAL","MIXED_USE"];
const FACINGS = ["East","West","North","South","North-East","North-West","South-East","South-West"];

interface Props {
  plot?: Plot | null;
  onClose: () => void;
  onSaved: () => void;
}

const empty: CreatePlotPayload = {
  title: "", description: "", city: "", locality: "", address: "",
  sizeSqFt: 0, size: 0, sizeUnit: "sqft", price: 0,
  status: "AVAILABLE", plotType: "RESIDENTIAL",
  amenities: [], facing: "", plotNumber: "",
};

export function PlotFormModal({ plot, onClose, onSaved }: Props) {
  const [form, setForm] = useState<CreatePlotPayload>(empty);
  const [amenitiesText, setAmenitiesText] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (plot) {
      const sizeSqFt = plot.sizeSqFt || plot.size || 0;
      setForm({
        title: plot.title, description: plot.description ?? "", city: plot.city,
        locality: plot.locality, address: plot.address ?? "",
        sizeSqFt, size: sizeSqFt, sizeUnit: plot.sizeUnit ?? "sqft",
        price: plot.price, status: plot.status,
        plotType: plot.plotType ?? "RESIDENTIAL",
        amenities: plot.amenities ?? [], facing: plot.facing ?? "",
        plotNumber: plot.plotNumber ?? "",
      });
      setAmenitiesText((plot.amenities ?? []).join(", "));
    }
  }, [plot]);

  const set = (k: keyof CreatePlotPayload, v: string | number) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const amenities = amenitiesText.split(",").map((s) => s.trim()).filter(Boolean);
    const payload   = { ...form, amenities, size: form.sizeSqFt };
    const res = plot ? await updatePlot(plot.id, payload) : await createPlot(payload);
    setLoading(false);
    if (res.success) { toast.success(plot ? "Plot updated!" : "Plot created!"); onSaved(); }
    else              toast.error(res.error ?? "Failed to save plot");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(10,17,32,0.85)", backdropFilter: "blur(8px)" }}>
      <div className="glass rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
          <h2 className="font-medium" style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
            {plot ? "Edit Plot" : "Create Plot"}
          </h2>
          <button onClick={onClose}><X size={18} style={{ color: "var(--text-muted)" }} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 grid grid-cols-2 gap-4">
          {/* Plot Type — full width with visual pills */}
          <div style={{ gridColumn: "span 2" }}>
            <label className="text-xs mb-2 block" style={{ color: "var(--text-muted)" }}>Plot Type</label>
            <div className="flex flex-wrap gap-2">
              {PLOT_TYPES.map((type) => {
                const meta = PLOT_TYPE_META[type];
                const active = form.plotType === type;
                return (
                  <button key={type} type="button"
                    onClick={() => set("plotType", type)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{
                      background: active ? meta.bg : "rgba(255,255,255,0.04)",
                      color:      active ? meta.color : "var(--text-secondary)",
                      border:     `1px solid ${active ? meta.color + "40" : "rgba(255,255,255,0.08)"}`,
                    }}>
                    {meta.emoji} {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text fields */}
          {[
            { label: "Title",    key: "title",    col: 2, req: true  },
            { label: "City",     key: "city",     col: 1, req: true  },
            { label: "Locality", key: "locality", col: 1, req: true  },
            { label: "Address",  key: "address",  col: 2, req: false },
            { label: "Plot Number", key: "plotNumber", col: 1, req: false },
          ].map(({ label, key, col, req }) => (
            <div key={key} style={{ gridColumn: `span ${col}` }}>
              <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>{label}</label>
              <input className="input-base h-10 text-sm"
                value={String((form as Record<string, unknown>)[key] ?? "")}
                onChange={(e) => set(key as keyof CreatePlotPayload, e.target.value)}
                required={req} />
            </div>
          ))}

          {/* Facing */}
          <div>
            <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Facing</label>
            <select className="input-base h-10 text-sm" value={form.facing} onChange={(e) => set("facing", e.target.value)}>
              <option value="">Select…</option>
              {FACINGS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>

          {/* Size */}
          <div>
            <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Size (sqft)</label>
            <input type="number" className="input-base h-10 text-sm" value={form.sizeSqFt || ""}
              onChange={(e) => { const v = Number(e.target.value); set("sizeSqFt", v); set("size", v); }}
              required />
          </div>

          {/* Price */}
          <div>
            <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Price (₹)</label>
            <input type="number" className="input-base h-10 text-sm" value={form.price || ""}
              onChange={(e) => set("price", Number(e.target.value))} required />
          </div>

          {/* Status */}
          <div>
            <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Status</label>
            <select className="input-base h-10 text-sm" value={form.status} onChange={(e) => set("status", e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
            </select>
          </div>

          {/* Description */}
          <div style={{ gridColumn: "span 2" }}>
            <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Description</label>
            <textarea rows={3} className="input-base text-sm resize-none" value={form.description}
              onChange={(e) => set("description", e.target.value)} />
          </div>

          {/* Amenities */}
          <div style={{ gridColumn: "span 2" }}>
            <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Amenities (comma-separated)</label>
            <input className="input-base h-10 text-sm" placeholder="Park, School, Metro…"
              value={amenitiesText} onChange={(e) => setAmenitiesText(e.target.value)} />
          </div>

          {/* Actions */}
          <div style={{ gridColumn: "span 2" }} className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm"
              style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-secondary)" }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
              style={{ background: "var(--color-brand-500)", color: "white" }}>
              {loading ? "Saving…" : plot ? "Update Plot" : "Create Plot"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
