import Link from "next/link";
import { MapPin, BarChart2, Shield } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col auth-grid relative overflow-hidden">
      {/* Glow orbs */}
      <div
        className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(217,114,28,0.12) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute bottom-[-200px] right-[-200px] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(217,114,28,0.08) 0%, transparent 70%)",
        }}
      />

      {/* Nav */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "var(--color-brand-500)" }}
          >
            <MapPin size={16} className="text-white" />
          </div>
          <span
            className="text-lg font-semibold tracking-tight"
            style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
          >
            Plots Platform
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-sm rounded-lg transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            Sign in
          </Link>
          <Link href="/register" className="btn-primary text-sm px-5 py-2">
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-24">
        <div
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-8 border animate-fade-in"
          style={{
            background: "rgba(217,114,28,0.1)",
            border: "1px solid rgba(217,114,28,0.25)",
            color: "var(--color-brand-300)",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          Real-estate intelligence platform
        </div>

        <h1
          className="text-5xl md:text-7xl font-light leading-tight mb-6 animate-slide-up"
          style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
        >
          Manage your plots.
          <br />
          <em style={{ color: "var(--color-brand-400)" }}>Intelligently.</em>
        </h1>

        <p
          className="max-w-xl text-lg leading-relaxed mb-10 animate-slide-up delay-100"
          style={{ color: "var(--text-secondary)", opacity: 0 }}
        >
          A unified platform for listing, tracking and managing real-estate plots
          — built for businesses that move fast.
        </p>

        <div
          className="flex flex-col sm:flex-row gap-4 animate-slide-up delay-200"
          style={{ opacity: 0 }}
        >
          <Link href="/register" className="btn-primary px-8 py-3.5">
            Create your account
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg text-sm font-medium border transition-all duration-200"
            style={{
              border: "1px solid rgba(255,255,255,0.1)",
              color: "var(--text-secondary)",
            }}
          >
            Sign in
          </Link>
        </div>

        {/* Feature pills */}
        <div
          className="flex flex-wrap justify-center gap-3 mt-16 animate-fade-in delay-400"
          style={{ opacity: 0 }}
        >
          {[
            { icon: MapPin, label: "Plot listings" },
            { icon: BarChart2, label: "Analytics" },
            { icon: Shield, label: "Role-based access" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
                color: "var(--text-secondary)",
              }}
            >
              <Icon size={14} style={{ color: "var(--color-brand-400)" }} />
              {label}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
