/**
 * lib/auth.ts
 * Server-side helpers for JWT cookie management.
 * Uses `jose` (Edge-compatible) for token operations.
 */

import { jwtVerify } from "jose";
import type { JwtPayload } from "@/types";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "change-me"
);

export const COOKIE_ACCESS  = "access_token";
export const COOKIE_REFRESH = "refresh_token";
export const COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

/**
 * Decode and verify a JWT using the shared secret.
 * Returns null on any error so callers can treat it as "unauthenticated".
 */
export async function decodeToken(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JwtPayload;
  } catch {
    return null;
  }
}

/**
 * Build Set-Cookie header strings for access + refresh tokens.
 */
export function buildAuthCookies(
  accessToken: string,
  refreshToken: string
): string[] {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return [
    `${COOKIE_ACCESS}=${accessToken}; HttpOnly; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`,
    `${COOKIE_REFRESH}=${refreshToken}; HttpOnly; Path=/; Max-Age=${COOKIE_MAX_AGE * 4}; SameSite=Lax${secure}`,
  ];
}

/**
 * Build Set-Cookie headers that clear both auth cookies.
 */
export function buildClearAuthCookies(): string[] {
  return [
    `${COOKIE_ACCESS}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`,
    `${COOKIE_REFRESH}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`,
  ];
}
