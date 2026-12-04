import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import { LoadingProvider } from "../context/LoadingProvider";
import { ReactNode } from "react";

export const metadata = {
  title: "Sawwood Trading Management",
  description: "Professional Sawwood Timber & Wooden Logs Management Web Application",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-800 antialiased font-sans min-h-screen">
        <LoadingProvider>
          <AuthProvider>{children}</AuthProvider>
        </LoadingProvider>
      </body>
    </html>
  );
}
