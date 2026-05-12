import type { PlotStatus, PlotType, EnquiryStatus } from "@/types";

export function formatPrice(price: number): string {
  if (!price) return "Price on request";
  if (price >= 10_000_000) return `₹${(price / 10_000_000).toFixed(2)} Cr`;
  if (price >= 100_000)    return `₹${(price / 100_000).toFixed(2)} L`;
  return `₹${price.toLocaleString("en-IN")}`;
}

export function statusColor(status: PlotStatus): { bg: string; text: string } {
  switch (status) {
    case "AVAILABLE":         return { bg: "rgba(52,211,153,0.15)",  text: "#34d399" };
    case "SOLD":              return { bg: "rgba(248,113,113,0.15)", text: "#f87171" };
    case "RESERVED":          return { bg: "rgba(251,191,36,0.15)",  text: "#fbbf24" };
    case "UNDER_NEGOTIATION": return { bg: "rgba(96,165,250,0.15)",  text: "#60a5fa" };
    default:                  return { bg: "rgba(90,105,128,0.15)",  text: "#9aa5b8" };
  }
}

export function statusLabel(status: PlotStatus): string {
  return status.replace(/_/g, " ");
}

// ─── Plot Type ─────────────────────────────────────────────────────────────

export const PLOT_TYPE_META: Record<PlotType, { label: string; emoji: string; color: string; bg: string }> = {
  RESIDENTIAL:  { label: "Residential",  emoji: "🏠", color: "#34d399", bg: "rgba(52,211,153,0.12)"  },
  COMMERCIAL:   { label: "Commercial",   emoji: "🏬", color: "#60a5fa", bg: "rgba(96,165,250,0.12)"  },
  OFFICE:       { label: "Office",       emoji: "🏢", color: "#a78bfa", bg: "rgba(167,139,250,0.12)" },
  INDUSTRIAL:   { label: "Industrial",   emoji: "🏭", color: "#f59e0b", bg: "rgba(245,158,11,0.12)"  },
  AGRICULTURAL: { label: "Agricultural", emoji: "🌾", color: "#86efac", bg: "rgba(134,239,172,0.12)" },
  MIXED_USE:    { label: "Mixed Use",    emoji: "🏙️", color: "#fb7185", bg: "rgba(251,113,133,0.12)"  },
};

export function plotTypeLabel(type: PlotType): string {
  return PLOT_TYPE_META[type]?.label ?? type;
}

export function plotTypeColor(type: PlotType): { bg: string; color: string } {
  const m = PLOT_TYPE_META[type];
  return { bg: m?.bg ?? "rgba(90,105,128,0.12)", color: m?.color ?? "#9aa5b8" };
}

// ─── Enquiry ───────────────────────────────────────────────────────────────

export function enquiryStatusColor(status: EnquiryStatus): { bg: string; text: string } {
  switch (status) {
    case "NEW":          return { bg: "rgba(96,165,250,0.15)",  text: "#60a5fa" };
    case "IN_PROGRESS":  return { bg: "rgba(251,191,36,0.15)",  text: "#fbbf24" };
    case "CONTACTED":    return { bg: "rgba(52,211,153,0.15)",  text: "#34d399" };
    case "CLOSED":       return { bg: "rgba(90,105,128,0.15)",  text: "#9aa5b8" };
    default:             return { bg: "rgba(90,105,128,0.15)",  text: "#9aa5b8" };
  }
}

export function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now  = new Date();
  const diff = now.getTime() - date.getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return "just now";
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  < 30) return `${days}d ago`;
  return date.toLocaleDateString("en-IN");
}

export function getUserIdFromToken(token: string): string | null {
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload));
    return decoded.userId ?? decoded.sub ?? null;
  } catch {
    return null;
  }
}
