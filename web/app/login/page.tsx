"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import logo from "@/app/assets/logo.webp";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("saved-credentials");
    if (saved) {
      const { username: u, password: p } = JSON.parse(saved);
      setUsername(u);
      setPassword(p);
    }
  }, []);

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
        return;
      }

      const data = await res.json();
      localStorage.setItem("token", data.accessToken);
      localStorage.setItem("saved-credentials", JSON.stringify({ username, password }));
      const returnUrl = localStorage.getItem("returnUrl") || "/admin";
      localStorage.removeItem("returnUrl");
      router.push(returnUrl);
    } catch {
      setError("មានបញ្ហាកើតឡើង");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Card */}
        <div className="rounded-3xl bg-white px-8 py-10 shadow-[0_4px_24px_rgba(0,0,0,0.08)]">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <Image src={logo} alt="Chae-neng" height={64} priority />
          </div>

          <h1 className="text-xl font-bold text-center text-gray-900 mb-1">ចូលប្រើប្រាស់</h1>
          <p className="text-center text-sm text-gray-400 mb-8">Admin Panel</p>

          {!showForm ? (
            <div className="flex flex-col gap-3">
              <a
                href="/"
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100 transition"
              >
                មើលផលិតផល
              </a>
              <button
                type="button"
                onClick={() => { setShowForm(true); setTimeout(() => document.getElementById("username-input")?.focus(), 50); }}
                className="w-full rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-700 transition"
              >
                កែតម្លៃផលិតផល
              </button>
            </div>
          ) : (
            <form id="login-form" onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600 text-center">
                  {error}
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 pl-1">ឈ្មោះអ្នកប្រើប្រាស់</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  id="username-input"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 pl-1">ពាក្យសម្ងាត់</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gray-900 text-white py-3 text-sm font-medium hover:bg-gray-700 disabled:opacity-50 transition"
              >
                {loading ? "កំពុងចូល..." : "ចូល"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-full rounded-xl border border-gray-200 py-2.5 text-sm text-gray-500 hover:bg-gray-50 transition"
              >
                ← ត្រឡប់
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
