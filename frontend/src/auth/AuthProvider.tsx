import React, { createContext, useContext, useMemo, useState } from "react";
import axios from "axios";
import User from "../domain/User";

const STORAGE_KEY = "taskflow.user";
const TOKEN_KEY = "taskflow.token";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const jsonHeaders = {
  headers: { "Content-Type": "application/json" },
};

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as User;
    if (!parsed?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

function normalizeUser(data: unknown): User {
  const payload = data as Record<string, unknown>;
  const nested = (payload.user ?? payload) as Record<string, unknown>;
  const id = String(nested.id ?? nested.userId ?? "");
  const name = String(nested.name ?? nested.username ?? nested.email ?? "Account");
  const email = String(nested.email ?? "");

  if (!id) {
    throw new Error("Login succeeded but no user id was returned");
  }

  return { id, name, email };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
                                                                        children,
                                                                      }) => {
  const [user, setUser] = useState<User | null>(() => readStoredUser());

  const persist = (next: User | null, token?: string) => {
    setUser(next);
    if (next) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      }
    } else {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
  };

  const api = useMemo<AuthContextType>(
      () => ({
        user,
        login: async (email, password) => {
          const response = await axios.post(
              "/api/auth/login",
              { email, password },
              jsonHeaders
          );
          const token = (response.data as Record<string, unknown>).token as
              | string
              | undefined;
          persist(normalizeUser(response.data), token);
        },
        register: async (username, email, password) => {
          // Step 1: Create the account. Backend returns UserDto — NO token.
          await axios.post(
              "/api/auth/register",
              { username, email, password },
              jsonHeaders
          );
          // Step 2: Auto-login to get a JWT token so the user is fully authenticated.
          // Register does not return a token (see idea_background.md §6.1 / §9).
          const loginResponse = await axios.post(
              "/api/auth/login",
              { email, password },
              jsonHeaders
          );
          const token = (loginResponse.data as Record<string, unknown>).token as
              | string
              | undefined;
          persist(normalizeUser(loginResponse.data), token);
        },
        logout: () => persist(null),
      }),
      [user]
  );

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};