import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET ?? "change-me");
const ADMIN_PATHS = ["/admin"];
const AUTH_REQUIRED_PATHS = ["/dashboard", "/plots", "/shortlist", "/enquiries"];

function matchesPath(pathname: string, paths: string[]): boolean {
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/_next") || pathname.startsWith("/api/") || pathname.includes(".")) {
    return NextResponse.next();
  }

  const token = req.cookies.get("access_token")?.value;
  let role: string | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      role = (payload as { role?: string }).role ?? null;
    } catch { role = null; }
  }

  const isAuthenticated = role !== null;

  if (isAuthenticated && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL(role === "ADMIN" ? "/admin" : "/dashboard", req.url));
  }

  if (matchesPath(pathname, ADMIN_PATHS)) {
    if (!isAuthenticated) return NextResponse.redirect(new URL("/login?from=/admin", req.url));
    if (role !== "ADMIN") return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (matchesPath(pathname, AUTH_REQUIRED_PATHS)) {
    if (!isAuthenticated) return NextResponse.redirect(new URL(`/login?from=${encodeURIComponent(pathname)}`, req.url));
  }

  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
