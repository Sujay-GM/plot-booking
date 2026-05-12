import { NextRequest, NextResponse } from "next/server";
import { buildAuthCookies } from "@/lib/auth";
import type { ApiResponse, AuthResponse } from "@/types";

const BACKEND = process.env.API_URL ?? "http://localhost:5000";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const upstream = await fetch(`${BACKEND}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const upstreamData = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json<ApiResponse>(
        { success: false, data: null, error: upstreamData?.message ?? upstreamData?.error ?? "Registration failed" },
        { status: upstream.status }
      );
    }
    const authResult: AuthResponse = upstreamData?.data ?? upstreamData;
    const { user, accessToken, refreshToken } = authResult;
    const response = NextResponse.json<ApiResponse<{ user: AuthResponse["user"] }>>(
      { success: true, data: { user }, message: upstreamData?.message ?? "Registration successful." },
      { status: 201 }
    );
    buildAuthCookies(accessToken, refreshToken).forEach((c) =>
      response.headers.append("Set-Cookie", c)
    );
    return response;
  } catch (err) {
    console.error("[BFF /api/auth/register]", err);
    return NextResponse.json<ApiResponse>({ success: false, data: null, error: "Internal server error" }, { status: 500 });
  }
}
