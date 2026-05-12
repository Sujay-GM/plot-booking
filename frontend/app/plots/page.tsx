"use client";
import { useState, useEffect, useCallback } from "react";
import { MapPin } from "lucide-react";
import { PlotCard } from "@/components/plots/PlotCard";
import { PlotFiltersBar } from "@/components/plots/PlotFilters";
import { PageLoader } from "@/components/ui/LoadingSpinner";
import { ErrorFallback } from "@/components/ui/ErrorFallback";
import { getPlots } from "@/lib/services/plots";
import { getShortlist, addToShortlist, removeFromShortlist } from "@/lib/services/enquiry";
import type { Plot, PlotFilters } from "@/types";
import toast from "react-hot-toast";

export default function PlotsPage() {
  const [plots, setPlots] = useState<Plot[]>([]);
  const [shortlistIds, setShortlistIds] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<PlotFilters>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    const [plotsRes, shortRes] = await Promise.all([getPlots(filters), getShortlist()]);
    setLoading(false);
    if (!plotsRes.success) { setError(plotsRes.error ?? "Failed to load plots"); return; }
    setPlots(plotsRes.data);
    if (shortRes.success) setShortlistIds(new Set(shortRes.data.map((s) => s.plotId)));
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  async function toggleShortlist(plotId: string) {
    const isShort = shortlistIds.has(plotId);
    if (isShort) {
      const res = await removeFromShortlist(plotId);
      if (res.success) { setShortlistIds((s) => { const n = new Set(s); n.delete(plotId); return n; }); toast.success("Removed from shortlist"); }
      else toast.error(res.error ?? "Failed");
    } else {
      const res = await addToShortlist(plotId);
      if (res.success) { setShortlistIds((s) => new Set([...s, plotId])); toast.success("Added to shortlist"); }
      else toast.error(res.error ?? "Failed");
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8 animate-slide-up">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(217,114,28,0.15)" }}>
            <MapPin size={18} style={{ color: "var(--color-brand-400)" }} />
          </div>
          <span className="text-xs font-medium uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Browse</span>
        </div>
        <h1 className="text-4xl font-light" style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
          Available <em style={{ color: "var(--color-brand-400)" }}>Plots</em>
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
          Discover {plots.length} plots across multiple cities.
        </p>
      </div>

      <PlotFiltersBar filters={filters} onChange={setFilters} />

      {loading ? <PageLoader message="Loading plots…" /> :
       error ? <ErrorFallback message={error} onRetry={load} /> :
       plots.length === 0 ? (
         <div className="glass rounded-xl p-12 text-center">
           <MapPin size={40} className="mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
           <p className="text-sm" style={{ color: "var(--text-secondary)" }}>No plots match your filters.</p>
         </div>
       ) : (
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
           {plots.map((plot) => (
             <PlotCard key={plot.id} plot={plot} isShortlisted={shortlistIds.has(plot.id)} onToggleShortlist={toggleShortlist} />
           ))}
         </div>
       )}
    </div>
  );
}
