import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { authApi } from "../api/auth";
import { isMockMode, readToken } from "../api/client";
import { demoUser } from "../api/mockAdapter";
import type { User } from "../api/types";
interface AuthState {
  user: User | null;
  setSession: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthState | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(isMockMode ? demoUser : null);
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    const signedOut = () => {
      setUser(null);
      queryClient.clear();
      void router.navigate({ to: "/login" });
    };
    window.addEventListener("scamshield-signed-out", signedOut);
    if (readToken()) void authApi.me().then(setUser).catch(signedOut);
    else setUser(null);
    return () => window.removeEventListener("scamshield-signed-out", signedOut);
  }, [router, queryClient]);
  const setSession = async (token: string, account: User) => {
    localStorage.setItem("scamshield_token", token);
    setUser(account);
    queryClient.clear();
    await router.invalidate();
  };
  const logout = async () => {
    await authApi.logout();
    localStorage.setItem("scamshield_token", "signed-out");
    setUser(null);
    queryClient.clear();
    await router.navigate({ to: "/login" });
  };
  return (
    <AuthContext.Provider value={{ user, setSession, logout }}>{children}</AuthContext.Provider>
  );
}
export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("AuthProvider is required.");
  return auth;
}
