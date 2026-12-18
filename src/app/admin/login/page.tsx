"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Неверный логин или пароль");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Ошибка подключения к серверу");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#F7F5F2] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#E6E1D9] bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#181A1B] text-white">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-5 text-center text-2xl font-extrabold text-[#181A1B]">
          Панель управления
        </h1>
        <p className="mt-1.5 text-center text-sm text-[#66635E]">
          Маркиза ТД — вход для владельца
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="admin-user" className="block text-xs font-semibold text-[#181A1B]">
              Логин
            </label>
            <input
              id="admin-user"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E6E1D9] bg-[#F7F5F2]/60 px-4 py-3 text-sm outline-none focus:border-[#B86B43] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#181A1B]">
              Пароль
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              className="mt-1.5 w-full rounded-xl border border-[#E6E1D9] bg-[#F7F5F2]/60 px-4 py-3 text-sm outline-none focus:border-[#B86B43] focus:bg-white"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#B86B43] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A15A35] disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Входим..." : "Войти"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs font-medium text-[#66635E] hover:text-[#181A1B]">
            ← Вернуться на сайт
          </Link>
        </div>
      </div>
    </div>
  );
}
