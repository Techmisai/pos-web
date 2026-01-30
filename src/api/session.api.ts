import { Session } from "@/domain/session";
import { api } from "./http";

export const getSessions = () =>
  api.get<Session[]>("/sessions");

export const getAllSessions = () =>
  api.get<Session[]>("/sessions/all");

export const createSession = (name: string) =>
  api.post<Session>("/sessions", { name });

export const updateSession = (id: string, name: string) =>
  api.patch<Session>(`/sessions/${id}`, { name });

export const switchSession = (name: string) =>
  api.post<Session>("/sessions/switch", { name });

export const deleteSession = (id: string) =>
  api.delete(`/sessions/${id}`);

export const updateSessionTiming = (
  id: string,
  startTime: string,
  endTime: string
) =>
  api.patch<Session>(`/sessions/${id}`, {
    startTime,
    endTime,
  });

export const deactivateAllSessions = () =>
  api.post<{
    message: string;
    deactivatedCount: number;
  }>("/sessions/deactivate-all");