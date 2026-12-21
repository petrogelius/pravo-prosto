import Link from "next/link";
import type { User } from "@/db/schema";
import { signout } from "@/lib/actions";
import { PlusIcon, ScalesIcon } from "@/components/icons";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className={`grid h-9 w-9 place-items-center rounded-xl ${dark ? "bg-gold-400 text-navy-950" : "bg-navy-900 text-gold-400"}`}>
        <ScalesIcon width={20} height={20} />
      </span>
      <span className={`font-serif text-xl font-bold tracking-tight ${dark ? "text-white" : "text-navy-900"}`}>
        Право<span className="text-gold-500">Просто</span>
      </span>
    </Link>
  );
}

export function Header({ user }: { user: User }) {
  return (
    <header className="sticky top-0 z-40 border-b border-navy-900/10 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Logo />
          <nav className="hidden items-center gap-1 text-sm font-medium text-slate-600 sm:flex">
            <Link href="/dashboard" className="rounded-lg px-3 py-2 transition hover:bg-navy-900/5 hover:text-navy-900">
              Мои дела
            </Link>
            <Link href="/analyses/new" className="rounded-lg px-3 py-2 transition hover:bg-navy-900/5 hover:text-navy-900">
              Новый анализ
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden text-right md:block">
            <p className="text-sm font-semibold text-navy-900">{user.name}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
          <Link
            href="/analyses/new"
            className="hidden items-center gap-1.5 rounded-xl bg-gold-500 px-3.5 py-2 text-sm font-semibold text-navy-950 shadow-sm transition hover:bg-gold-400 sm:inline-flex"
          >
            <PlusIcon width={16} height={16} />
            Новое дело
          </Link>
          <form action={signout}>
            <button
              type="submit"
              className="rounded-xl border border-navy-900/15 bg-white px-3.5 py-2 text-sm font-semibold text-navy-900 transition hover:bg-navy-900 hover:text-white"
            >
              Выйти
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
