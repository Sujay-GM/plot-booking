/**
 * store/useAuthStore.ts
 * Global auth state managed with Zustand.
 * Persists user info in sessionStorage so a page refresh re-hydrates the UI.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { User, Role } from "@/types";

interface AuthState {
  user: User | null;
  role: Role | null;
  isAuthenticated: boolean;

  /** Called after a successful login / register API response */
  login: (user: User) => void;

  /** Clears all auth state (call after /api/auth/logout) */
  logout: () => void;

  /** Patch user fields (e.g. after profile update) */
  updateUser: (partial: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      role: null,
      isAuthenticated: false,

      login(user) {
        set({ user, role: user.role, isAuthenticated: true });
      },

      logout() {
        set({ user: null, role: null, isAuthenticated: false });
      },

      updateUser(partial) {
        set((state) => ({
          user: state.user ? { ...state.user, ...partial } : null,
        }));
      },
    }),
    {
      name: "plots-auth",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? sessionStorage : ((() => ({
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        })) as typeof sessionStorage)
      ),
      // Only persist the user payload, not the functions
      partialize: (s) => ({ user: s.user, role: s.role, isAuthenticated: s.isAuthenticated }),
    }
  )
);
