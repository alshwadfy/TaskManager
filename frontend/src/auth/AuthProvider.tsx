import React, { createContext, useContext, useMemo, useState } from "react";
import axios from "axios";
import User from "../domain/User";

const STORAGE_KEY = "taskflow.user";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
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

  const persist = (next: User | null) => {
    setUser(next);
    if (next) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      localStorage.removeItem(STORAGE_KEY);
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
        persist(normalizeUser(response.data));
      },
      register: async (name, email, password) => {
        const response = await axios.post(
          "/api/auth/register",
          { name, email, password },
          jsonHeaders
        );
        persist(normalizeUser(response.data));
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
