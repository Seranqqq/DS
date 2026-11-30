"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { AlertCircle, Loader2, Trees } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLoading } from "../../context/LoadingProvider";
import "./login-uiverse.css";

function LoginAvatar() {
  return (
    <label htmlFor="uv-login-blind" className="uv-login-avatar" aria-label="Toggle password visibility">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" id="uv-login-monkey" aria-hidden="true">
        <ellipse cx="53.7" cy="33" rx="8.3" ry="8.2" fill="#89664c" />
        <ellipse cx="53.7" cy="33" rx="5.4" ry="5.4" fill="#ffc5d3" />
        <ellipse cx="10.2" cy="33" rx="8.2" ry="8.2" fill="#89664c" />
        <ellipse cx="10.2" cy="33" rx="5.4" ry="5.4" fill="#ffc5d3" />
        <g fill="#89664c">
          <path d="m43.4 10.8c1.1-.6 1.9-.9 1.9-.9-3.2-1.1-6-1.8-8.5-2.1 1.3-1 2.1-1.3 2.1-1.3-20.4-2.9-30.1 9-30.1 19.5h46.4c-.7-7.4-4.8-12.4-11.8-15.2" />
          <path d="m55.3 27.6c0-9.7-10.4-17.6-23.3-17.6s-23.3 7.9-23.3 17.6c0 2.3.6 4.4 1.6 6.4-1 2-1.6 4.2-1.6 6.4 0 9.7 10.4 17.6 23.3 17.6s23.3-7.9 23.3-17.6c0-2.3-.6-4.4-1.6-6.4 1-2 1.6-4.1 1.6-6.4" />
        </g>
        <path d="m52 28.2c0-16.9-20-6.1-20-6.1s-20-10.8-20 6.1c0 4.7 2.9 9 7.5 11.7-1.3 1.7-2.1 3.6-2.1 5.7 0 6.1 6.6 11 14.7 11s14.7-4.9 14.7-11c0-2.1-.8-4-2.1-5.7 4.4-2.7 7.3-7 7.3-11.7" fill="#e0ac7e" />
        <g fill="#3b302a" className="uv-login-eye-nose">
          <path d="m35.1 38.7c0 1.1-.4 2.1-1 2.1-.6 0-1-.9-1-2.1 0-1.1.4-2.1 1-2.1.6.1 1 1 1 2.1" />
          <path d="m30.9 38.7c0 1.1-.4 2.1-1 2.1-.6 0-1-.9-1-2.1 0-1.1.4-2.1 1-2.1.5.1 1 1 1 2.1" />
          <ellipse cx="40.7" cy="31.7" rx="3.5" ry="4.5" className="uv-login-eye-r" />
          <ellipse cx="23.3" cy="31.7" rx="3.5" ry="4.5" className="uv-login-eye-l" />
        </g>
      </svg>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" id="uv-login-hands" aria-hidden="true">
        <path fill="#89664C" d="M9.4,32.5L2.1,61.9H14c-1.6-7.7,4-21,4-21L9.4,32.5z" />
        <path fill="#FFD6BB" d="M15.8,24.8c0,0,4.9-4.5,9.5-3.9c2.3,0.3-7.1,7.6-7.1,7.6s9.7-8.2,11.7-5.6c1.8,2.3-8.9,9.8-8.9,9.8s10-8.1,9.6-4.6c-0.3,3.8-7.9,12.8-12.5,13.8C11.5,43.2,6.3,39,9.8,24.4C11.6,17,13.3,25.2,15.8,24.8" />
        <path fill="#89664C" d="M54.8,32.5l7.3,29.4H50.2c1.6-7.7-4-21-4-21L54.8,32.5z" />
        <path fill="#FFD6BB" d="M48.4,24.8c0,0-4.9-4.5-9.5-3.9c-2.3,0.3,7.1,7.6,7.1,7.6s-9.7-8.2-11.7-5.6c-1.8,2.3,8.9,9.8,8.9,9.8s-10-8.1-9.7-4.6c0.4,3.8,8,12.8,12.6,13.8c6.6,1.3,11.8-2.9,8.3-17.5C52.6,17,50.9,25.2,48.4,24.8" />
      </svg>
    </label>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const { runWithLoader, navigate, setPageReady } = useLoading();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setPageReady("/login");
  }, [setPageReady]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) return setError("Email address is required.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Please enter a valid email address.");
    if (!password) return setError("Password is required.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");

    setLoading(true);
    try {
      await runWithLoader("hamster", "Signing in…", () => login(email.trim(), password));
      navigate("/");
    } catch (err: any) {
      let message = "Invalid email or password. Please verify your credentials.";
      if (["auth/user-not-found", "auth/wrong-password", "auth/invalid-credential"].includes(err.code)) {
        message = "Incorrect email or password. Only Firebase-created users can log in.";
      } else if (err.code === "auth/too-many-requests") {
        message = "Access is temporarily disabled after several failed attempts. Try again later.";
      } else if (err.code === "auth/network-request-failed") {
        message = "Network connection failed. Check your internet connection and try again.";
      } else if (err.message) message = err.message;
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-bg-wrapper relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-8">
      {/* Subtle Geometric Dot Grid Pattern */}
      <div className="login-bg-grid" aria-hidden="true" />

      {/* Smooth Luminous Ambient Orbs */}
      <div className="login-orb login-orb-1" aria-hidden="true" />
      <div className="login-orb login-orb-2" aria-hidden="true" />
      <div className="login-orb login-orb-3" aria-hidden="true" />
      <div className="login-orb login-orb-4" aria-hidden="true" />

      {/* Subtle Floating Ambient Particles */}
      <div className="login-particle particle-1" aria-hidden="true" />
      <div className="login-particle particle-2" aria-hidden="true" />
      <div className="login-particle particle-3" aria-hidden="true" />
      <div className="login-particle particle-4" aria-hidden="true" />
      <div className="login-particle particle-5" aria-hidden="true" />

      {/* Clean Brand Header: Removed "Timber Trading Management" and "Authorized Admin Portal" */}
      <header className="relative z-10 mb-6 text-center">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-tr from-blue-600 to-blue-500 text-white shadow-xl shadow-blue-500/30 ring-4 ring-white/10">
          <Trees size={26} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Sawwood Trading
        </h1>
      </header>

      {/* Login Card */}
      <section className="uv-login-card z-10" aria-label="Sign in to Sawwood Trading">
        <input
          className="uv-login-blind"
          type="checkbox"
          id="uv-login-blind"
          checked={!showPassword}
          onChange={(event) => setShowPassword(!event.target.checked)}
          aria-label={showPassword ? "Hide password" : "Show password"}
        />
        <label htmlFor="uv-login-blind" className="uv-login-toggle">
          <span className="uv-login-hide">Hide</span>
          <span className="uv-login-show">Show</span>
        </label>

        <form className="uv-login-form" onSubmit={handleSubmit}>
          <h2 className="uv-login-title">Sign In</h2>
          <label className="uv-login-label" htmlFor="uv-login-email">Email</label>
          <input
            className="uv-login-input"
            type="email"
            name="email"
            id="uv-login-email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="admin@sawwood.com"
            spellCheck={false}
            required
          />
          <div className="uv-login-password-row">
            <label className="uv-login-label" htmlFor="uv-login-password">Password</label>
          </div>
          <input
            className="uv-login-input"
            type={showPassword ? "text" : "password"}
            name="password"
            id="uv-login-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            placeholder="••••••••"
            spellCheck={false}
            required
            minLength={6}
          />

          {/* Note: "Protected system" text and shield icon have been completely removed as requested */}

          {error && (
            <div className="uv-login-error" role="alert">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button className="uv-login-submit" type="submit" disabled={loading}>
            {loading ? (
              <span className="uv-login-feedback">
                <Loader2 size={16} className="animate-spin" /> Signing in…
              </span>
            ) : (
              "Sign In to Dashboard"
            )}
          </button>
        </form>
        <LoginAvatar />
      </section>

      <p className="relative z-10 mt-6 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} Sawwood Trading. All rights reserved.
      </p>
    </main>
  );
}
