"use client";

import { createContext, useContext, useCallback } from "react";
import { signOut, useSession } from "next-auth/react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { data: session, status } = useSession();

  const authReady = status !== "loading";
  const currentUser = session?.user
    ? {
        id: session.user.id || session.user.email,
        email: session.user.email,
        name: session.user.name || session.user.email?.split("@")[0],
        role: session.user.role || "student",
        image: session.user.image || null,
      }
    : null;

  const isAdmin = currentUser?.role === "admin";
  const isAuthenticated = Boolean(currentUser);

  const logout = useCallback(async () => {
    try {
      await signOut({ redirect: false });
    } catch (err) {
      console.error("Sign out error:", err);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAdmin,
        isAuthenticated,
        authReady,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
