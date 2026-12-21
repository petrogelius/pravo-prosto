import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/header";

export const metadata: Metadata = {
  title: "Регистрация",
};

export const dynamic = "force-dynamic";

export default async function SignUpPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-navy-950 px-4 py-12">
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-navy-600/30 blur-3xl" />
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-paper p-8 shadow-2xl shadow-black/30 sm:p-10">
        <Logo />
        <h1 className="mt-6 font-serif text-3xl font-bold text-navy-950">Создайте аккаунт</h1>
        <p className="mt-2 text-sm text-slate-600">
          Бесплатно и за 30 секунд. После регистрации вы сможете создавать и хранить юридические разборы ваших
          ситуаций.
        </p>
        <AuthForm mode="signup" />
        <p className="mt-6 rounded-2xl bg-cream px-4 py-3 text-xs leading-relaxed text-slate-500">
          Регистрируясь, вы соглашаетесь хранить свои данные в личном кабинете сервиса. Мы не передаём их третьим
          лицам.
        </p>
      </div>
    </main>
  );
}
