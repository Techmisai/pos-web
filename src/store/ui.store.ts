import { create } from "zustand";

export type NotificationType = "success" | "error" | "info";

type Notification = {
  id: number;
  type: NotificationType;
  message: string;
};

type UIState = {
  loadingCount: number;
  serverDown: boolean;
  notifications: Notification[];

  showLoading: () => void;
  hideLoading: () => void;
  setServerDown: (v: boolean) => void;

  notifySuccess: (msg: string) => void;
  notifyError: (msg: string) => void;
  notifyInfo: (msg: string) => void;

  removeNotification: (id: number) => void;
};

export const useUIStore = create<UIState>((set) => ({
  loadingCount: 0,
  serverDown: false,
  notifications: [],

  showLoading: () =>
    set((s) => ({ loadingCount: s.loadingCount + 1 })),

  hideLoading: () =>
    set((s) => ({
      loadingCount: Math.max(0, s.loadingCount - 1),
    })),

  setServerDown: (v) => set({ serverDown: v }),

  notifySuccess: (message) =>
    set((s) => ({
      notifications: [
        ...s.notifications,
        { id: Date.now(), type: "success", message },
      ],
    })),

  notifyError: (message) =>
    set((s) => ({
      notifications: [
        ...s.notifications,
        { id: Date.now(), type: "error", message },
      ],
    })),

  notifyInfo: (message) =>
    set((s) => ({
      notifications: [
        ...s.notifications,
        { id: Date.now(), type: "info", message },
      ],
    })),

  removeNotification: (id) =>
    set((s) => ({
      notifications: s.notifications.filter((n) => n.id !== id),
    })),
}));