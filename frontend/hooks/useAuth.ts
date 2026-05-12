/**
 * hooks/useAuth.ts
 * Thin wrapper that combines Zustand store with server calls.
 */

"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import axios from "axios";
import type { LoginPayload, RegisterPayload, ApiResponse, User } from "@/types";

export function useAuth() {
  const router = useRouter();
  const { user, role, isAuthenticated, login, logout: storeLogout } = useAuthStore();

  const loginFn = async (
    payload: LoginPayload
  ): Promise<ApiResponse<{ user: User }>> => {
    try {
      const { data } = await axios.post<ApiResponse<{ user: User }>>(
        "/api/auth/login",
        payload
      );
      if (data.success && data.data?.user) {
        login(data.data.user);
      }
      return data;
    } catch (err: unknown) {
      const e = err as { response?: { data?: ApiResponse } };
      return (
        e.response?.data ?? {
          success: false,
          data: null as unknown as { user: User },
          error: "Login failed",
        }
      );
    }
  };

  const registerFn = async (
    payload: RegisterPayload
  ): Promise<ApiResponse<{ user: User }>> => {
    try {
      const { data } = await axios.post<ApiResponse<{ user: User }>>(
        "/api/auth/register",
        payload
      );
      if (data.success && data.data?.user) {
        login(data.data.user);
      }
      return data;
    } catch (err: unknown) {
      const e = err as { response?: { data?: ApiResponse } };
      return (
        e.response?.data ?? {
          success: false,
          data: null as unknown as { user: User },
          error: "Registration failed",
        }
      );
    }
  };

  const logoutFn = async () => {
    try {
      await axios.post("/api/auth/logout");
    } catch {
      // best-effort
    }
    storeLogout();
    router.push("/login");
  };

  return {
    user,
    role,
    isAuthenticated,
    login: loginFn,
    register: registerFn,
    logout: logoutFn,
  };
}
