import { api } from "@/api/http";
import { User } from "@/domain/user";

export async function getUsers(): Promise<User[]> {
  const res = await api.get("/users");
  return res.data;
}

export async function createUser(data: {
  name: string;
  password: string;
  role: string;
}) {
  return api.post("/users", data);
}

export async function updateUser(
  id: string,
  data: { name?: string; password?: string; role?: string }
) {
  return api.patch(`/users/${id}`, data);
}

export async function setUserActive(id: string, isActive: boolean) {
  return api.patch(`/users/${id}/active`, { isActive });
}

export async function deleteUser(id: string) {
  return api.delete(`/users/${id}`);
}