"use client";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  message?: string;
  onRetry?: () => void;
}

export function ErrorFallback({ message = "Something went wrong.", onRetry }: Props) {
  return (
    <div className="glass rounded-xl p-8 text-center">
      <div className="flex justify-center mb-3">
        <AlertTriangle size={32} style={{ color: "#f87171" }} />
      </div>
      <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg transition-colors"
          style={{ background: "rgba(217,114,28,0.15)", color: "var(--color-brand-300)" }}
        >
          <RefreshCw size={14} />
          Retry
        </button>
      )}
    </div>
  );
}
