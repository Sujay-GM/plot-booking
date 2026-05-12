"use client";
import { useState, useEffect } from "react";
import { ShieldCheck, Plus, Pencil, Trash2, RefreshCw } from "lucide-react";
import { getPlots, deletePlot } from "@/lib/services/plots";
import { getAllEnquiries, updateEnquiry } from "@/lib/services/enquiry";
import { AdminTable } from "@/components/admin/AdminTable";
import { PlotFormModal } from "@/components/admin/PlotFormModal";
import { EnquiryStatusBadge } from "@/components/enquiry/EnquiryStatusBadge";
import { PageLoader } from "@/components/ui/LoadingSpinner";
import { ErrorFallback } from "@/components/ui/ErrorFallback";
import { formatPrice, timeAgo, statusLabel, PLOT_TYPE_META } from "@/lib/utils";
import type { Plot, Enquiry, EnquiryStatus } from "@/types";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/useAuthStore";

type Tab = "plots" | "enquiries";
const ENQUIRY_STATUSES: EnquiryStatus[] = ["NEW", "IN_PROGRESS", "CONTACTED", "CLOSED"];

export default function AdminPage() {
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<Tab>("plots");
  const [plots, setPlots] = useState<Plot[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editPlot, setEditPlot] = useState<Plot | null | undefined>(undefined);
  const [remarksMap, setRemarksMap] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true); setError(null);
    const [pr, er] = await Promise.all([getPlots(), getAllEnquiries()]);
    setLoading(false);
    if (!pr.success) { setError(pr.error ?? "Failed"); return; }
    setPlots(pr.data);
    if (er.success) setEnquiries(er.data);
  }

  useEffect(() => { load(); }, []);

  async function handleDeletePlot(id: string) {
    if (!confirm("Delete this plot?")) return;
    const res = await deletePlot(id);
    if (res.success) { toast.success("Plot deleted"); setPlots((p) => p.filter((x) => x.id !== id)); }
    else toast.error(res.error ?? "Failed");
  }

  async function handleUpdateEnquiryStatus(id: string, status: EnquiryStatus) {
    const res = await updateEnquiry(id, { status });
    if (res.success) { toast.success("Status updated"); setEnquiries((prev) => prev.map((e) => e.id === id ? { ...e, status } : e)); }
    else toast.error(res.error ?? "Failed");
  }

  async function handleSaveRemarks(id: string) {
    const remarks = remarksMap[id] ?? "";
    const res = await updateEnquiry(id, { remarks });
    if (res.success) { toast.success("Remarks saved"); setEnquiries((prev) => prev.map((e) => e.id === id ? { ...e, remarks } : e)); }
    else toast.error(res.error ?? "Failed");
  }

  const plotCols = [
    { key: "title", header: "Plot", render: (p: Plot) => (
      <div>
        <p className="font-medium text-sm" style={{ color: "var(--text-primary)" }}>{p.title}</p>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{p.locality ? `${p.locality}, ` : ""}{p.city}</p>
      </div>
    )},
    { key: "type", header: "Type", width: "120px", render: (p: Plot) => {
      const meta = PLOT_TYPE_META[p.plotType] ?? PLOT_TYPE_META.RESIDENTIAL;
      return (
        <span className="text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit"
          style={{ background: meta.bg, color: meta.color }}>
          {meta.emoji} {meta.label}
        </span>
      );
    }},
    { key: "size",   header: "Size",  width: "100px", render: (p: Plot) => `${(p.sizeSqFt || p.size || 0).toLocaleString()} sqft` },
    { key: "price",  header: "Price", width: "120px", render: (p: Plot) => formatPrice(p.price) },
    { key: "status", header: "Status", width: "140px", render: (p: Plot) => (
      <span className="text-xs px-2 py-1 rounded-full" style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-secondary)" }}>
        {statusLabel(p.status)}
      </span>
    )},
    { key: "actions", header: "", width: "80px", render: (p: Plot) => (
      <div className="flex gap-2">
        <button onClick={() => setEditPlot(p)} className="p-1.5 rounded-lg" style={{ background: "rgba(217,114,28,0.1)", color: "var(--color-brand-400)" }}>
          <Pencil size={13} />
        </button>
        <button onClick={() => handleDeletePlot(p.id)} className="p-1.5 rounded-lg" style={{ background: "rgba(248,113,113,0.1)", color: "#f87171" }}>
          <Trash2 size={13} />
        </button>
      </div>
    )},
  ];

  const enquiryCols = [
    { key: "plot",    header: "Plot",    render: (e: Enquiry) => <p className="text-sm truncate max-w-[180px]" style={{ color: "var(--text-primary)" }}>{e.plot?.title ?? e.plotId}</p> },
    { key: "user",    header: "From",    render: (e: Enquiry) => <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{e.user?.email ?? e.userId}</p> },
    { key: "message", header: "Message", render: (e: Enquiry) => <p className="text-xs truncate max-w-[200px]" style={{ color: "var(--text-muted)" }}>{e.message}</p> },
    { key: "status",  header: "Status",  width: "160px", render: (e: Enquiry) => (
      <select value={e.status} onChange={(ev) => handleUpdateEnquiryStatus(e.id, ev.target.value as EnquiryStatus)}
        className="text-xs rounded-lg px-2 py-1.5 outline-none"
        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", color: "var(--text-secondary)" }}>
        {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
      </select>
    )},
    { key: "remarks", header: "Remarks", render: (e: Enquiry) => (
      <div className="flex gap-1">
        <input value={remarksMap[e.id] ?? e.remarks ?? ""}
          onChange={(ev) => setRemarksMap((m) => ({ ...m, [e.id]: ev.target.value }))}
          placeholder="Add remark…" className="text-xs rounded-lg px-2 py-1 outline-none w-36"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "var(--text-secondary)" }} />
        <button onClick={() => handleSaveRemarks(e.id)} className="p-1.5 rounded-lg" style={{ background: "rgba(52,211,153,0.1)", color: "#34d399" }}>
          <RefreshCw size={12} />
        </button>
      </div>
    )},
    { key: "date", header: "Date", width: "90px", render: (e: Enquiry) => <span className="text-xs" style={{ color: "var(--text-muted)" }}>{timeAgo(e.createdAt)}</span> },
  ];

  // Stats
  const typeStats = Object.entries(PLOT_TYPE_META).map(([type, meta]) => ({
    type, meta,
    count: plots.filter((p) => p.plotType === type).length,
  })).filter((s) => s.count > 0);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8 animate-slide-up">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(167,139,250,0.15)" }}>
            <ShieldCheck size={18} style={{ color: "#a78bfa" }} />
          </div>
          <span className="text-xs font-medium uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Admin Console</span>
        </div>
        <h1 className="text-4xl font-light" style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>Admin Panel</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Logged in as <span style={{ color: "#a78bfa" }}>{user?.email}</span>
        </p>
      </div>

      {/* Plot type summary chips */}
      {!loading && typeStats.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {typeStats.map(({ type, meta, count }) => (
            <div key={type} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
              style={{ background: meta.bg, color: meta.color, border: `1px solid ${meta.color}30` }}>
              {meta.emoji} {meta.label} <span className="font-bold">{count}</span>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {(["plots", "enquiries"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className="px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors"
            style={{
              background: tab === t ? "rgba(167,139,250,0.15)" : "rgba(255,255,255,0.04)",
              color: tab === t ? "#c4b5fd" : "var(--text-secondary)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}>
            {t} {t === "plots" ? `(${plots.length})` : `(${enquiries.length})`}
          </button>
        ))}
      </div>

      {tab === "plots" && (
        <>
          <div className="flex justify-end mb-4">
            <button onClick={() => setEditPlot(null)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
              style={{ background: "var(--color-brand-500)", color: "white" }}>
              <Plus size={15} /> New Plot
            </button>
          </div>
          {loading ? <PageLoader /> : error ? <ErrorFallback message={error} onRetry={load} /> :
            <AdminTable columns={plotCols} data={plots} keyFn={(p) => p.id} emptyMessage="No plots yet. Create one above." />}
        </>
      )}

      {tab === "enquiries" && (
        loading ? <PageLoader /> : error ? <ErrorFallback message={error} onRetry={load} /> :
          <AdminTable columns={enquiryCols} data={enquiries} keyFn={(e) => e.id} emptyMessage="No enquiries yet." />
      )}

      {editPlot !== undefined && (
        <PlotFormModal plot={editPlot} onClose={() => setEditPlot(undefined)} onSaved={() => { setEditPlot(undefined); load(); }} />
      )}
    </div>
  );
}
