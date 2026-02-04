import { create } from "zustand";

export type AuthUser = {
  id: string;
  name: string;
  role: string;
};

type AuthState = {
  user: AuthUser | null;
  hydrated: boolean;

  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  logout: () => void;
  hydrate: () => void;
};

const STORAGE_KEY = "auth_user";

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  hydrated: false,

  setUser: (user) => {
    set({ user });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  },

  clearUser: () => {
    set({ user: null });
    localStorage.removeItem(STORAGE_KEY);
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
    set({ user: null });

    if (window.location.pathname !== "/login") {
      window.history.replaceState(null, "", "/login");
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  },

  hydrate: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const user = JSON.parse(raw) as AuthUser;
        set({ user, hydrated: true });
        return;
      }
    }
    catch {
      localStorage.removeItem(STORAGE_KEY);
    }

    set({ user: null, hydrated: true });
  },
}));