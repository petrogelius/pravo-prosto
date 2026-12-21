import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/header";

export const metadata: Metadata = {
  title: "Вход",
};

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-navy-950 px-4 py-12">
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-navy-600/30 blur-3xl" />
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-paper p-8 shadow-2xl shadow-black/30 sm:p-10">
        <Logo />
        <h1 className="mt-6 font-serif text-3xl font-bold text-navy-950">С возвращением</h1>
        <p className="mt-2 text-sm text-slate-600">
          Войдите, чтобы продолжить работу со своими юридическими делами.
        </p>
        <AuthForm mode="signin" />
      </div>
    </main>
  );
}
