import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { authApi } from "../api/auth";
import { clearToken, readToken, writeToken } from "../api/client";
import type { User } from "../api/types";
interface AuthState {
  user: User | null;
  authReady: boolean;
  setSession: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthState | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    let active = true;
    const signedOut = () => {
      if (!active) return;
      setUser(null);
      setAuthReady(true);
      queryClient.clear();
      void router.navigate({ to: "/login" });
    };
    window.addEventListener("scamshield-signed-out", signedOut);
    if (readToken()) {
      void authApi
        .me()
        .then((account) => {
          if (!active) return;
          if (!account.is_active) {
            clearToken();
            setUser(null);
          } else {
            setUser(account);
          }
          setAuthReady(true);
        })
        .catch(() => {
          if (!active) return;
          clearToken();
          setUser(null);
          setAuthReady(true);
        });
    } else {
      setUser(null);
      setAuthReady(true);
    }
    return () => {
      active = false;
      window.removeEventListener("scamshield-signed-out", signedOut);
    };
  }, [router, queryClient]);
  const setSession = async (token: string, account: User) => {
    writeToken(token);
    setUser(account);
    setAuthReady(true);
    queryClient.clear();
    await router.invalidate();
  };
  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local credentials even if the remote token has already expired.
    } finally {
      clearToken();
      setUser(null);
      setAuthReady(true);
      queryClient.clear();
      await router.navigate({ to: "/login" });
    }
  };
  return (
    <AuthContext.Provider value={{ user, authReady, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("AuthProvider is required.");
  return auth;
}
