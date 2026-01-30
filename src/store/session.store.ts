import { create } from "zustand";
import {
  getSessions,
  getAllSessions,
  createSession,
  updateSession,
  switchSession,
  deleteSession,
  updateSessionTiming,
  deactivateAllSessions,
} from "@/api/session.api";
import { Session } from "@/domain/session";

interface SessionState {
  sessions: Session[];
  allSessions: Session[];
  loading: boolean;

  loadSessions: () => Promise<void>;
  loadAllSessions: () => Promise<void>;
  create: (name: string) => Promise<void>;
  rename: (id: string, name: string) => Promise<void>;
  activate: (name: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  updateTiming: (
    id: string,
    startTime: string,
    endTime: string
  ) => Promise<void>;
  deactivateAll: () => Promise<void>;
}

export const useSessionStore = create<SessionState>((set) => ({
  sessions: [],
  allSessions: [],
  loading: false,

  loadSessions: async () => {
    set({ loading: true });
    try {
      const res = await getSessions();
      set({ sessions: res.data });
    } finally {
      set({ loading: false });
    }
  },

  loadAllSessions: async () => {
    set({ loading: true });
    try {
      const res = await getAllSessions();
      set({ allSessions: res.data });
    } finally {
      set({ loading: false });
    }
  },

  create: async (name) => {
    const res = await createSession(name);
    set((state) => ({
      sessions: [...state.sessions, res.data],
      allSessions: [...state.allSessions, res.data],
    }));
  },

  rename: async (id, name) => {
    const res = await updateSession(id, name);
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s.id === id ? res.data : s
      ),
      allSessions: state.allSessions.map((s) =>
        s.id === id ? res.data : s
      ),
    }));
  },

  activate: async (name) => {
    const res = await switchSession(name);
    set((state) => ({
      sessions: state.sessions.map((s) => ({
        ...s,
        isActive: s.id === res.data.id,
      })),
      allSessions: state.allSessions.map((s) => ({
        ...s,
        isActive: s.id === res.data.id,
      })),
    }));
  },

  remove: async (id) => {
    await deleteSession(id);
    set((state) => ({
      sessions: state.sessions.filter((s) => s.id !== id),
      allSessions: state.allSessions.map((s) =>
        s.id === id
          ? { ...s, isDeleted: true }
          : s
      ),
    }));
  },

  updateTiming: async (id, startTime, endTime) => {
    const res = await updateSessionTiming(id, startTime, endTime);

    set((state) => ({
      sessions: state.sessions.map((s) =>
        s.id === id ? res.data : s
      ),
      allSessions: state.allSessions.map((s) =>
        s.id === id ? res.data : s
      ),
    }));
  },

  deactivateAll: async () => {
    await deactivateAllSessions();

    set((state) => ({
      sessions: state.sessions.map((s) => ({
        ...s,
        isActive: false,
      })),
      allSessions: state.allSessions.map((s) => ({
        ...s,
        isActive: false,
      })),
    }));
  },
}));