import { create } from "zustand";

export type AuthUser = {
  id: string;
  name: string;
  role: string;
};

type AuthState = {
  user: AuthUser | null;

  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,

  setUser: (user) => {
    set({ user });
    localStorage.setItem("auth_user", JSON.stringify(user));
  },

  clearUser: () => {
    set({ user: null });
    localStorage.removeItem("auth_user");
  },

  logout: () => {
    set({ user: null });
    localStorage.removeItem("auth_user");
    window.location.href = "/login";
  },
}));