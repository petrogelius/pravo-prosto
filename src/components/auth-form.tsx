"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signin, signup } from "@/lib/actions";
import type { FormState } from "@/lib/types";

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const action = mode === "signin" ? signin : signup;
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, { error: null });
  const isSignin = mode === "signin";

  return (
    <form action={formAction} className="mt-8 space-y-4">
      {!isSignin && (
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-navy-900">
            Как к вам обращаться
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={60}
            placeholder="Например, Анна"
            className="w-full rounded-xl border border-navy-900/15 bg-white px-4 py-2.5 text-sm text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-400/40"
          />
        </div>
      )}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-navy-900">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.ru"
          className="w-full rounded-xl border border-navy-900/15 bg-white px-4 py-2.5 text-sm text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-400/40"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-navy-900">
          Пароль
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={isSignin ? 1 : 8}
          autoComplete={isSignin ? "current-password" : "new-password"}
          placeholder={isSignin ? "Ваш пароль" : "Минимум 8 символов"}
          className="w-full rounded-xl border border-navy-900/15 bg-white px-4 py-2.5 text-sm text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-400/40"
        />
      </div>

      {state.error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-navy-900/20 transition hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Подождите…" : isSignin ? "Войти" : "Создать аккаунт"}
      </button>

      <p className="pt-2 text-center text-sm text-slate-600">
        {isSignin ? (
          <>
            Нет аккаунта?{" "}
            <Link href="/signup" className="font-semibold text-gold-600 hover:underline">
              Зарегистрироваться
            </Link>
          </>
        ) : (
          <>
            Уже есть аккаунт?{" "}
            <Link href="/signin" className="font-semibold text-gold-600 hover:underline">
              Войти
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
