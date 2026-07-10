import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  isAdmin: () => boolean;
}

// NOTE on security tradeoff: storing the JWT in localStorage (via zustand's
// persist middleware) makes it readable by any JS running on the page, which
// is a real XSS risk in production. A production app would instead issue the
// token as an httpOnly, Secure, SameSite cookie set by the server so client
// JS can never read it. For this portfolio demo, localStorage keeps the
// setup simple (no server-side session storage) while still demonstrating a
// complete JWT auth flow end to end.
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      setAuth: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
      isAdmin: () => get().user?.role === "ADMIN",
    }),
    {
      name: "shopwave-auth",
    }
  )
);
