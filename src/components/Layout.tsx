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
    <div className="flex min-h-screen min-w-0 flex-col bg-slate-50 xl:flex-row">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Responsive Main Content Area */}
      <main className="flex min-w-0 flex-1 flex-col transition-all duration-300 xl:pl-72">
        <div className="mx-auto w-full max-w-[1440px] min-w-0 flex-1 p-3 sm:p-4 md:p-6 2xl:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
