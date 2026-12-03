"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { AuthUser } from "../interfaces/auth.interface";

type AuthContextValue = {
  user: AuthUser;
  updateUser: (user: AuthUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  user,
  updateUser,
  children,
}: AuthContextValue & { children: ReactNode }) {
  return (
    <AuthContext.Provider value={{ user, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("Profile controls must be used inside the dashboard.");
  }
  return context;
}
