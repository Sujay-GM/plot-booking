"use client";
import Link from "next/link";
import { MapPin, Maximize2, Bookmark, BookmarkCheck, IndianRupee } from "lucide-react";
import type { Plot } from "@/types";
import { formatPrice, statusColor, statusLabel, PLOT_TYPE_META } from "@/lib/utils";

interface Props {
  plot: Plot;
  isShortlisted?: boolean;
  onToggleShortlist?: (plotId: string) => void;
}

export function PlotCard({ plot, isShortlisted, onToggleShortlist }: Props) {
  const { bg, text }  = statusColor(plot.status);
  const typeMeta      = PLOT_TYPE_META[plot.plotType] ?? PLOT_TYPE_META.RESIDENTIAL;
  const displaySize   = plot.sizeSqFt || plot.size || 0;

  return (
    <div className="glass rounded-xl overflow-hidden group" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
      {/* Thumbnail */}
      <div className="relative h-44" style={{ background: "var(--surface-2)" }}>
        {plot.images?.[0] ? (
          <img src={plot.images[0]} alt={plot.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <span className="text-4xl">{typeMeta.emoji}</span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>{typeMeta.label}</span>
          </div>
        )}

        {/* Status badge */}
        <span className="absolute top-3 left-3 text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: bg, color: text }}>
          {statusLabel(plot.status)}
        </span>

        {/* Plot type badge */}
        <span
          className="absolute bottom-3 left-3 text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1"
          style={{ background: typeMeta.bg, color: typeMeta.color, border: `1px solid ${typeMeta.color}30` }}
        >
          {typeMeta.emoji} {typeMeta.label}
        </span>

        {/* Shortlist button */}
        {onToggleShortlist && (
          <button
            onClick={(e) => { e.preventDefault(); onToggleShortlist(plot.id); }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all"
            style={{ background: isShortlisted ? "rgba(217,114,28,0.9)" : "rgba(10,17,32,0.7)" }}
          >
            {isShortlisted
              ? <BookmarkCheck size={15} className="text-white" />
              : <Bookmark      size={15} style={{ color: "var(--text-secondary)" }} />}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="font-medium text-sm mb-1 truncate" style={{ color: "var(--text-primary)" }}>{plot.title}</h3>
        <div className="flex items-center gap-1 mb-3">
          <MapPin size={12} style={{ color: "var(--text-muted)" }} />
          <span className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
            {plot.locality ? `${plot.locality}, ` : ""}{plot.city}
          </span>
        </div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1">
            <Maximize2 size={12} style={{ color: "var(--color-brand-400)" }} />
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{displaySize.toLocaleString()} sqft</span>
          </div>
          <div className="flex items-center gap-1">
            <IndianRupee size={12} style={{ color: "var(--color-brand-400)" }} />
            <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{formatPrice(plot.price)}</span>
          </div>
        </div>
        <Link
          href={`/plots/${plot.id}`}
          className="block w-full text-center text-xs py-2 rounded-lg transition-colors"
          style={{ background: "rgba(217,114,28,0.15)", color: "var(--color-brand-300)" }}
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
