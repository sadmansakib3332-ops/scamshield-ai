import { client } from "./client";
import type { Envelope, RegisterInput, User } from "./types";
export const authApi = {
  login: async (email: string, password: string) =>
    (await client.post<Envelope<{ token: string; user: User }>>("/auth/login", { email, password }))
      .data.data,
  register: async (input: RegisterInput) =>
    (await client.post<Envelope<{ token: string; user: User }>>("/auth/register", input)).data.data,
  me: async () => (await client.get<Envelope<User>>("/auth/me")).data.data,
  logout: async () => {
    await client.post("/auth/logout");
  },
};
