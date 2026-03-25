import { api } from "./http";

export async function loginApi(
  name: string,
  password: string
) {
  const res = await api.post("/users/login", {
    name,
    password,
  });

  const user = res.data;

  if (
    user.role !== "cashier_manager" &&
    user.role !== "owner"
  ) {
    throw {
      response: {
        data: {
          error: "Access denied: Web login allowed only for Admin users",
        },
      },
    };
  }

  return user;
}