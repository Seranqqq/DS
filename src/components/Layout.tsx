"use client";

import React, { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import { useAuth } from "../context/AuthContext";
import FullScreenLoader from "./FullScreenLoader";

export default function Layout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return <FullScreenLoader kind="hamster" message="Verifying your account…" />;
  }

  if (!user) {
    return <FullScreenLoader kind="hamster" message="Redirecting to sign in…" />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Responsive Main Content Area */}
      <main className="flex-1 lg:pl-72 flex flex-col min-w-0 transition-all duration-300">
        <div className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
