"use client";
import { Toaster } from "react-hot-toast";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: "rgba(14,24,41,0.95)",
          border: "1px solid rgba(255,255,255,0.1)",
          color: "#f0ece4",
          fontFamily: "var(--font-body)",
          fontSize: "14px",
          backdropFilter: "blur(12px)",
        },
        success: {
          iconTheme: { primary: "#d9721c", secondary: "#f0ece4" },
        },
        error: {
          iconTheme: { primary: "#f87171", secondary: "#f0ece4" },
        },
      }}
    />
  );
}
