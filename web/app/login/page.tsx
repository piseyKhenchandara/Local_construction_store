"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import logo from "@/app/assets/logo.webp";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Remember the username only — never store the password.
  useEffect(() => {
    localStorage.removeItem("saved-credentials"); // clean up old plaintext data
    const savedUser = localStorage.getItem("saved-username");
    if (savedUser) setUsername(savedUser);
  }, []);

  // Focus the right field when the form opens
  useEffect(() => {
    if (!showForm) return;
    (username ? passwordRef : usernameRef).current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showForm]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        setError("ឈ្មោះអ្នកប្រើប្រាស់ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ");
        setPassword("");
        passwordRef.current?.focus();
        return;
      }

      const data = await res.json();
      localStorage.setItem("token", data.accessToken);
      localStorage.setItem("saved-username", username);

      // Only allow internal paths (prevents open redirects like //evil.com)
      const stored = localStorage.getItem("returnUrl");
      const returnUrl =
        stored && stored.startsWith("/") && !stored.startsWith("//") ? stored : "/admin";
      localStorage.removeItem("returnUrl");
      router.push(returnUrl);
    } catch {
      setError("មានបញ្ហាកើតឡើង");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base sm:text-sm text-gray-900 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 px-4">
      <div className="w-full max-w-sm">
        <div className="rounded-3xl bg-white px-8 py-10 shadow-[0_4px_24px_rgba(0,0,0,0.08)]">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <Image src={logo} alt="Chae-neng" height={64} priority />
          </div>

          <h1 className="text-xl font-bold text-center text-gray-900 mb-1">ចូលប្រើប្រាស់</h1>
          <p className="text-center text-sm text-gray-400 mb-8">Admin Panel</p>

          {!showForm ? (
            <div key="choice" className="flex flex-col gap-3 animate-[fadeIn_.2s_ease-out]">
              <a
                href="/"
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100 active:scale-[0.98] transition"
              >
                <EyeIcon className="h-4 w-4" />
                មើលផលិតផល
              </a>
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-700 active:scale-[0.98] transition"
              >
                <PencilIcon className="h-4 w-4" />
                កែតម្លៃផលិតផល
              </button>
            </div>
          ) : (
            <form
              key="form"
              onSubmit={handleSubmit}
              className="space-y-4 animate-[fadeIn_.2s_ease-out]"
              noValidate={false}
            >
              <div aria-live="polite">
                {error && (
                  <div className="flex items-center justify-center gap-2 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
                    <AlertIcon className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="username" className="text-xs font-medium text-gray-500 pl-1">
                  ឈ្មោះអ្នកប្រើប្រាស់
                </label>
                <input
                  ref={usernameRef}
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="password" className="text-xs font-medium text-gray-500 pl-1">
                  ពាក្យសម្ងាត់
                </label>
                <div className="relative">
                  <input
                    ref={passwordRef}
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-gray-400 hover:text-gray-700 transition"
                  >
                    {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !username || !password}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 text-white py-3 text-sm font-medium hover:bg-gray-700 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition"
              >
                {loading && <Spinner className="h-4 w-4" />}
                {loading ? "កំពុងចូល..." : "ចូល"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setError("");
                }}
                className="w-full rounded-xl py-2.5 text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition"
              >
                ← ត្រឡប់
              </button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">© {new Date().getFullYear()} Chae-neng</p>
      </div>

      {/* Keyframes for the fade-in (or move to globals.css) */}
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}

/* ---------- Small inline icons (no extra dependency) ---------- */

type IconProps = { className?: string };

function EyeIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6A16.7 16.7 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="M2 2l20 20" />
    </svg>
  );
}

function PencilIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
  );
}

function AlertIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  );
}

function Spinner({ className }: IconProps) {
  return (
    <svg className={`${className} animate-spin`} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={3} className="opacity-25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}
