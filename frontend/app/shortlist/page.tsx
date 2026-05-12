"use client";
import { useState, useEffect } from "react";
import { Bookmark } from "lucide-react";
import { getShortlist, removeFromShortlist } from "@/lib/services/enquiry";
import { PlotCard } from "@/components/plots/PlotCard";
import { PageLoader } from "@/components/ui/LoadingSpinner";
import { ErrorFallback } from "@/components/ui/ErrorFallback";
import type { Shortlist } from "@/types";
import toast from "react-hot-toast";

export default function ShortlistPage() {
  const [items, setItems] = useState<Shortlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true); setError(null);
    const res = await getShortlist();
    setLoading(false);
    if (!res.success) { setError(res.error ?? "Failed to load"); return; }
    setItems(res.data);
  }

  useEffect(() => { load(); }, []);

  async function handleRemove(plotId: string) {
    const res = await removeFromShortlist(plotId);
    if (res.success) { setItems((prev) => prev.filter((i) => i.plotId !== plotId)); toast.success("Removed"); }
    else toast.error(res.error ?? "Failed");
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8 animate-slide-up">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(217,114,28,0.15)" }}>
            <Bookmark size={18} style={{ color: "var(--color-brand-400)" }} />
          </div>
          <span className="text-xs font-medium uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Saved</span>
        </div>
        <h1 className="text-4xl font-light" style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
          Your <em style={{ color: "var(--color-brand-400)" }}>Shortlist</em>
        </h1>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorFallback message={error} onRetry={load} /> :
        items.length === 0 ? (
          <div className="glass rounded-xl p-12 text-center">
            <Bookmark size={40} className="mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>No plots shortlisted yet. Browse plots and bookmark them.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((item) => item.plot && (
              <PlotCard key={item.id} plot={item.plot as import("@/types").Plot} isShortlisted onToggleShortlist={() => handleRemove(item.plotId)} />
            ))}
          </div>
        )}
    </div>
  );
}
