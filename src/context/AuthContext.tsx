"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { AuthUser } from "../lib/types";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isDemo: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user: AuthUser }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isDemo: false,
  login: async () => ({ success: false, user: { uid: "", email: null, displayName: null } }),
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isDemo, setIsDemo] = useState<boolean>(false);

  useEffect(() => {
    let unsubscribe = () => {};

    const initAuth = async () => {
      try {
        const { auth, isDemoConfig } = await import("../lib/firebase");
        setIsDemo(isDemoConfig);

        if (!auth || isDemoConfig) {
          setLoading(false);
          return;
        }

        const { onAuthStateChanged } = await import("firebase/auth");
        unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
          if (firebaseUser) {
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName:
                firebaseUser.displayName ||
                firebaseUser.email?.split("@")[0] ||
                "Administrator",
            });
          } else {
            setUser(null);
          }
          setLoading(false);
        });
      } catch (err: any) {
        console.warn("Auth init error:", err?.message);
        setLoading(false);
      }
    };

    initAuth();
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; user: AuthUser }> => {
    const { auth, isDemoConfig } = await import("../lib/firebase");

    if (auth && !isDemoConfig) {
      try {
        const { signInWithEmailAndPassword } = await import("firebase/auth");
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const fbUser = userCredential.user;
        const loggedUser: AuthUser = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName:
            fbUser.displayName ||
            fbUser.email?.split("@")[0] ||
            "Administrator",
        };
        setUser(loggedUser);
        localStorage.removeItem("sawwood_demo_user");
        return { success: true, user: loggedUser };
      } catch (fbError) {
        throw fbError;
      }
    }

    throw new Error("Firebase Authentication is not configured. Add valid Firebase environment variables before signing in.");
  };

  const logout = async (): Promise<void> => {
    try {
      const { auth, isDemoConfig } = await import("../lib/firebase");
      if (auth && !isDemoConfig) {
        const { signOut } = await import("firebase/auth");
        await signOut(auth).catch(() => {});
      }
    } catch {
      // ignore
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isDemo, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
