/**
 * POST /api/auth/logout
 * Clears httpOnly auth cookies.
 */

import { NextResponse } from "next/server";
import { buildClearAuthCookies } from "@/lib/auth";
import type { ApiResponse } from "@/types";

export async function POST() {
  const response = NextResponse.json<ApiResponse>(
    { success: true, data: null, message: "Logged out successfully" },
    { status: 200 }
  );

  const cookies = buildClearAuthCookies();
  cookies.forEach((c) => response.headers.append("Set-Cookie", c));

  return response;
}
