import { api } from "./http";

export async function loginApi(
  name: string,
  password: string
) {
  const res = await api.post("/users/login", {
    name,
    password,
  });

  return res.data;
}