/**
 * GET /api/auth/me
 * Returns the currently authenticated user by forwarding to auth-service.
 */

import { NextRequest, NextResponse } from "next/server";
import { COOKIE_ACCESS } from "@/lib/auth";
import type { ApiResponse } from "@/types";

const AUTH_SERVICE = process.env.AUTH_SERVICE_URL ?? "http://localhost:5001";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_ACCESS)?.value;

  if (!token) {
    return NextResponse.json<ApiResponse>(
      { success: false, data: null, error: "Unauthenticated" },
      { status: 401 }
    );
  }

  try {
    const upstream = await fetch(`${AUTH_SERVICE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const upstreamData = await upstream.json();

    if (!upstream.ok) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          data: null,
          error: upstreamData?.message ?? "Failed to fetch user",
        },
        { status: upstream.status }
      );
    }

    return NextResponse.json<ApiResponse>(
      { success: true, data: upstreamData?.data ?? upstreamData },
      { status: 200 }
    );
  } catch (err) {
    console.error("[BFF /api/auth/me]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, data: null, error: "Internal server error" },
      { status: 500 }
    );
  }
}
