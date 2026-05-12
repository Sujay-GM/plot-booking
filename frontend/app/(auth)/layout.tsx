import Link from "next/link";
import { MapPin } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex auth-grid relative overflow-hidden">
      {/* Ambient glows */}
      <div
        className="absolute top-[-180px] right-[-180px] w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(217,114,28,0.1) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute bottom-[-200px] left-[-100px] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(217,114,28,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Left panel — branding */}
      <div
        className="hidden lg:flex flex-col justify-between w-[420px] shrink-0 p-12 border-r relative"
        style={{
          background: "rgba(10,17,32,0.6)",
          borderColor: "rgba(255,255,255,0.05)",
        }}
      >
        <Link href="/" className="flex items-center gap-3 group">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
            style={{ background: "var(--color-brand-500)" }}
          >
            <MapPin size={18} className="text-white" />
          </div>
          <span
            className="text-xl font-medium"
            style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
          >
            Plots Platform
          </span>
        </Link>

        <div>
          <h2
            className="text-4xl font-light leading-snug mb-4"
            style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
          >
            Your real estate
            <br />
            <em style={{ color: "var(--color-brand-400)" }}>command centre.</em>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            List plots, manage enquiries, and grow your business — all from one
            place.
          </p>
        </div>

        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          © {new Date().getFullYear()} Plots Platform. All rights reserved.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        {children}
      </div>
    </div>
  );
}
