"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Maximize2, IndianRupee, Compass, Hash, Calendar, Bookmark, BookmarkCheck } from "lucide-react";
import { getPlotById } from "@/lib/services/plots";
import { addToShortlist, removeFromShortlist, getShortlist, getMyEnquiries } from "@/lib/services/enquiry";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { EnquiryStatusBadge } from "@/components/enquiry/EnquiryStatusBadge";
import { PageLoader } from "@/components/ui/LoadingSpinner";
import { ErrorFallback } from "@/components/ui/ErrorFallback";
import { formatPrice, statusColor, statusLabel, timeAgo } from "@/lib/utils";
import type { Plot, Enquiry } from "@/types";
import toast from "react-hot-toast";

export default function PlotDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [plot, setPlot] = useState<Plot | null>(null);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImg, setActiveImg] = useState(0);

  async function load() {
    setLoading(true); setError(null);
    const [plotRes, shortRes, enqRes] = await Promise.all([
      getPlotById(id), getShortlist(), getMyEnquiries()
    ]);
    setLoading(false);
    if (!plotRes.success || !plotRes.data) { setError(plotRes.error ?? "Plot not found"); return; }
    setPlot(plotRes.data);
    if (shortRes.success) setIsShortlisted(shortRes.data.some((s) => s.plotId === id));
    if (enqRes.success) setEnquiries(enqRes.data.filter((e) => e.plotId === id));
  }

  useEffect(() => { load(); }, [id]);

  async function toggleShortlist() {
    if (isShortlisted) {
      const r = await removeFromShortlist(id);
      if (r.success) { setIsShortlisted(false); toast.success("Removed from shortlist"); }
    } else {
      const r = await addToShortlist(id);
      if (r.success) { setIsShortlisted(true); toast.success("Added to shortlist"); }
    }
  }

  if (loading) return <div className="max-w-5xl mx-auto px-6 py-10"><PageLoader /></div>;
  if (error || !plot) return <div className="max-w-5xl mx-auto px-6 py-10"><ErrorFallback message={error ?? "Not found"} onRetry={load} /></div>;

  const { bg, text } = statusColor(plot.status);

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm mb-6 transition-colors"
        style={{ color: "var(--text-secondary)" }}>
        <ArrowLeft size={16} /> Back to Plots
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left col */}
        <div className="lg:col-span-2 space-y-5">
          {/* Images */}
          <div className="glass rounded-xl overflow-hidden">
            <div className="relative h-72" style={{ background: "var(--surface-2)" }}>
              {plot.images?.[activeImg] ? (
                <img src={plot.images[activeImg]} alt={plot.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <MapPin size={48} style={{ color: "var(--text-muted)" }} />
                </div>
              )}
              <span className="absolute top-4 left-4 text-xs font-medium px-3 py-1.5 rounded-full" style={{ background: bg, color: text }}>
                {statusLabel(plot.status)}
              </span>
            </div>
            {plot.images.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto">
                {plot.images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)} className="flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden transition-all"
                    style={{ outline: i === activeImg ? "2px solid var(--color-brand-400)" : "none" }}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="glass rounded-xl p-5">
            <div className="flex items-start justify-between mb-1">
              <h1 className="text-2xl font-light" style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>{plot.title}</h1>
              <button onClick={toggleShortlist} className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg ml-3 flex-shrink-0"
                style={{ background: isShortlisted ? "rgba(217,114,28,0.15)" : "rgba(255,255,255,0.04)", color: isShortlisted ? "var(--color-brand-300)" : "var(--text-secondary)", border: "1px solid rgba(255,255,255,0.08)" }}>
                {isShortlisted ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                {isShortlisted ? "Saved" : "Save"}
              </button>
            </div>
            <div className="flex items-center gap-1 mb-4">
              <MapPin size={13} style={{ color: "var(--text-muted)" }} />
              <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{plot.address || `${plot.locality}, ${plot.city}`}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              {[
                { icon: Maximize2, label: "Size", value: `${plot.size} ${plot.sizeUnit}` },
                { icon: IndianRupee, label: "Price", value: formatPrice(plot.price) },
                { icon: Compass, label: "Facing", value: plot.facing || "N/A" },
                { icon: Hash, label: "Plot No.", value: plot.plotNumber || "N/A" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-lg p-3 text-center" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <Icon size={16} className="mx-auto mb-1" style={{ color: "var(--color-brand-400)" }} />
                  <p className="text-xs mb-0.5" style={{ color: "var(--text-muted)" }}>{label}</p>
                  <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{value}</p>
                </div>
              ))}
            </div>

            {plot.description && (
              <div className="mb-4">
                <h3 className="text-sm font-medium mb-2" style={{ color: "var(--text-primary)" }}>Description</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{plot.description}</p>
              </div>
            )}

            {plot.amenities.length > 0 && (
              <div>
                <h3 className="text-sm font-medium mb-2" style={{ color: "var(--text-primary)" }}>Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {plot.amenities.map((a) => (
                    <span key={a} className="text-xs px-2.5 py-1 rounded-full" style={{ background: "rgba(217,114,28,0.1)", color: "var(--color-brand-300)", border: "1px solid rgba(217,114,28,0.2)" }}>{a}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Enquiry history */}
          {enquiries.length > 0 && (
            <div className="glass rounded-xl p-5">
              <h3 className="text-sm font-medium mb-4" style={{ color: "var(--text-primary)" }}>Your Enquiries</h3>
              <div className="space-y-3">
                {enquiries.map((enq) => (
                  <div key={enq.id} className="rounded-lg p-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="flex items-start justify-between mb-2">
                      <EnquiryStatusBadge status={enq.status} />
                      <div className="flex items-center gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
                        <Calendar size={11} />{timeAgo(enq.createdAt)}
                      </div>
                    </div>
                    <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{enq.message}</p>
                    {enq.remarks && <p className="text-xs mt-2 italic" style={{ color: "var(--text-muted)" }}>Remark: {enq.remarks}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right col */}
        <div className="space-y-4">
          <div className="glass rounded-xl p-4">
            <p className="text-2xl font-light mb-1" style={{ fontFamily: "var(--font-display)", color: "var(--color-brand-400)" }}>
              {formatPrice(plot.price)}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {plot.price && plot.size ? `≈ ${formatPrice(Math.round(plot.price / plot.size))} / ${plot.sizeUnit}` : ""}
            </p>
          </div>
          <EnquiryForm plotId={plot.id} onSuccess={load} />
        </div>
      </div>
    </div>
  );
}
