"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const schema = z
  .object({
    companyName: z.string().min(2, "Company name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email"),
    phone: z
      .string()
      .min(10, "Phone must be at least 10 digits")
      .regex(/^\+?[\d\s\-()]+$/, "Invalid phone number"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain an uppercase letter")
      .regex(/[0-9]/, "Must contain a number"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser } = useAuth();

  const [showPw, setShowPw] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setApiError(null);
    setSuccessMsg(null);

    const { confirmPassword: _, ...payload } = data;
    const result = await registerUser(payload);

    if (result.success) {
      setSuccessMsg(
        (result as { message?: string }).message ??
          "Account created! Redirecting…"
      );
      setTimeout(() => router.push("/dashboard"), 1500);
    } else {
      setApiError(result.error ?? "Registration failed. Please try again.");
    }
  };

  return (
    <div className="w-full max-w-md animate-slide-up">
      <div className="glass rounded-2xl p-8 md:p-10">
        {/* Header */}
        <div className="mb-8">
          <h1
            className="text-3xl font-light mb-2"
            style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
          >
            Create account
          </h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Start managing your plots today
          </p>
        </div>

        {/* Alerts */}
        {apiError && (
          <div
            className="flex items-start gap-3 p-3.5 rounded-lg mb-6 text-sm animate-fade-in"
            style={{
              background: "rgba(248,113,113,0.1)",
              border: "1px solid rgba(248,113,113,0.2)",
              color: "#fca5a5",
            }}
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}
        {successMsg && (
          <div
            className="flex items-start gap-3 p-3.5 rounded-lg mb-6 text-sm animate-fade-in"
            style={{
              background: "rgba(52,211,153,0.1)",
              border: "1px solid rgba(52,211,153,0.2)",
              color: "#6ee7b7",
            }}
          >
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {/* Company Name */}
          <div className="space-y-1.5">
            <label
              className="block text-xs font-medium uppercase tracking-widest"
              style={{ color: "var(--text-muted)" }}
            >
              Company name
            </label>
            <input
              type="text"
              autoComplete="organization"
              placeholder="Acme Properties Ltd."
              {...register("companyName")}
              className={`input-base ${errors.companyName ? "error" : ""}`}
            />
            {errors.companyName && (
              <p className="text-xs" style={{ color: "#f87171" }}>
                {errors.companyName.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label
              className="block text-xs font-medium uppercase tracking-widest"
              style={{ color: "var(--text-muted)" }}
            >
              Work email
            </label>
            <input
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              {...register("email")}
              className={`input-base ${errors.email ? "error" : ""}`}
            />
            {errors.email && (
              <p className="text-xs" style={{ color: "#f87171" }}>
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label
              className="block text-xs font-medium uppercase tracking-widest"
              style={{ color: "var(--text-muted)" }}
            >
              Phone number
            </label>
            <input
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              {...register("phone")}
              className={`input-base ${errors.phone ? "error" : ""}`}
            />
            {errors.phone && (
              <p className="text-xs" style={{ color: "#f87171" }}>
                {errors.phone.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              className="block text-xs font-medium uppercase tracking-widest"
              style={{ color: "var(--text-muted)" }}
            >
              Password
            </label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min. 8 chars, 1 uppercase, 1 number"
                {...register("password")}
                className={`input-base pr-12 ${errors.password ? "error" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                style={{ color: "var(--text-muted)" }}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs" style={{ color: "#f87171" }}>
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label
              className="block text-xs font-medium uppercase tracking-widest"
              style={{ color: "var(--text-muted)" }}
            >
              Confirm password
            </label>
            <input
              type={showPw ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat your password"
              {...register("confirmPassword")}
              className={`input-base ${errors.confirmPassword ? "error" : ""}`}
            />
            {errors.confirmPassword && (
              <p className="text-xs" style={{ color: "#f87171" }}>
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full mt-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating account…
              </>
            ) : (
              "Create account"
            )}
          </button>
        </form>

        <p className="mt-6 text-sm text-center" style={{ color: "var(--text-muted)" }}>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium transition-colors"
            style={{ color: "var(--color-brand-400)" }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
