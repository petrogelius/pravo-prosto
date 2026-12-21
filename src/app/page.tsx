import Image from "next/image";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { TOPIC_LABELS } from "@/lib/analyzer";
import { Logo } from "@/components/header";
import { AlertIcon, ClockIcon, DocIcon, ListIcon, ScalesIcon, ShieldIcon, StepsIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: ScalesIcon,
    title: "Что говорит закон",
    text: "Никакого «канцелярита»: нормы закона переводим на человеческий язык и объясняем, что они значат именно в вашей ситуации.",
  },
  {
    icon: StepsIcon,
    title: "Пошаговый план",
    text: "Понятная очерёдность действий: что сделать сначала, куда пойти и что сказать — по пунктам.",
  },
  {
    icon: ListIcon,
    title: "Чек-лист и документы",
    text: "Список того, что проверить в документах, и перечень бумаг, которые стоит собрать заранее.",
  },
  {
    icon: ClockIcon,
    title: "Сроки, которые нельзя пропустить",
    text: "10 дней на обжалование, 6 месяцев на наследство, 3 года на иск — выделяем даты, от которых зависит исход дела.",
  },
  {
    icon: DocIcon,
    title: "Хранение дел в кабинете",
    text: "Создавайте, редактируйте и удаляйте разборы — все ваши юридические дела собраны в одном защищённом месте.",
  },
  {
    icon: ShieldIcon,
    title: "Риски простым языком",
    text: "Честно подсвечиваем, чем может обернуться промедление, и что будет, если ничего не делать.",
  },
];

const STEPS = [
  {
    n: "1",
    title: "Создайте аккаунт",
    text: "E-mail и пароль — и у вас есть личный кабинет. 30 секунд, без документов.",
  },
  {
    n: "2",
    title: "Опишите ситуацию",
    text: "Своими словами: что случилось, с кем, какие есть бумаги и переписка.",
  },
  {
    n: "3",
    title: "Получите разбор",
    text: "Тема определится сама. Вы увидите закон, план, чек-лист, сроки и риски — и сможете вернуться к делу позже.",
  },
];

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col">
      {/* Шапка */}
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo dark />
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="rounded-xl bg-gold-500 px-4 py-2 text-sm font-bold text-navy-950 shadow-lg shadow-gold-500/20 transition hover:bg-gold-400"
              >
                Перейти в мои дела
              </Link>
            ) : (
              <>
                <Link
                  href="/signin"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-white/90 transition hover:text-white"
                >
                  Войти
                </Link>
                <Link
                  href="/signup"
                  className="rounded-xl bg-gold-500 px-4 py-2 text-sm font-bold text-navy-950 shadow-lg shadow-gold-500/20 transition hover:bg-gold-400"
                >
                  Начать бесплатно
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950">
        <Image
          src="/images/hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/80 to-navy-900/40" />
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-24 pt-36 sm:px-6 sm:pb-32 sm:pt-44">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-gold-300">
            <ScalesIcon width={14} height={14} />
            Юридический анализ для обычных людей
          </p>
          <h1 className="mt-6 max-w-2xl font-serif text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-6xl">
            Разберём вашу ситуацию <span className="text-gold-400">человеческим языком</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
            Не нужно разбираться в кодексах. Опишите, что случилось, — и получите понятный разбор: что говорит
            закон, куда обращаться, какие документы собрать и какие сроки не пропустить.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            {user ? (
              <Link
                href="/dashboard"
                className="rounded-2xl bg-gold-500 px-7 py-3.5 text-base font-bold text-navy-950 shadow-xl shadow-gold-500/25 transition hover:bg-gold-400"
              >
                Открыть мои дела →
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="rounded-2xl bg-gold-500 px-7 py-3.5 text-base font-bold text-navy-950 shadow-xl shadow-gold-500/25 transition hover:bg-gold-400"
                >
                  Получить разбор бесплатно
                </Link>
                <Link
                  href="/signin"
                  className="rounded-2xl border border-white/25 px-7 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
                >
                  Войти
                </Link>
              </>
            )}
          </div>
          <p className="mt-5 text-sm text-slate-400">
            Регистрация за 30 секунд · Все дела хранятся в вашем личном кабинете · Бесплатно
          </p>
        </div>
      </section>

      {/* Возможности */}
      <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold-600">Что вы получите</p>
        <h2 className="mt-3 max-w-2xl font-serif text-3xl font-bold text-navy-950 sm:text-4xl">
          Юриспруденция без юридического образования
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-3xl border border-navy-900/10 bg-paper p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-navy-900/5"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-navy-900 text-gold-400">
                <f.icon width={22} height={22} />
              </span>
              <h3 className="mt-4 text-lg font-bold text-navy-950">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Темы */}
      <section className="border-y border-navy-900/10 bg-paper">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-serif text-3xl font-bold text-navy-950">Темы, которые мы умеем разбирать</h2>
          <p className="mt-3 max-w-2xl text-slate-600">
            Тема определяется автоматически по вашему описанию. Если вашей темы нет в списке — разбор будет собран по
            универсальному плану.
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            {TOPIC_LABELS.map((label) => (
              <span
                key={label}
                className="rounded-full border border-navy-900/10 bg-cream px-4 py-2 text-sm font-medium text-navy-800"
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Как это работает */}
      <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold-600">Три шага</p>
        <h2 className="mt-3 font-serif text-3xl font-bold text-navy-950 sm:text-4xl">Как это работает</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="relative rounded-3xl border border-navy-900/10 bg-paper p-7 shadow-sm">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-400 font-serif text-lg font-bold text-navy-950">
                {s.n}
              </span>
              <h3 className="mt-4 text-lg font-bold text-navy-950">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Дисклеймер */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
        <div className="flex items-start gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-6">
          <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700">
            <AlertIcon width={22} height={22} />
          </span>
          <div>
            <h3 className="font-bold text-amber-900">Важно понимать</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-900/80">
              ПравоПросто даёт автоматический разбор простым языком — это не юридическая консультация и не замена
              адвокату. Законы меняются, а в каждой ситуации есть нюансы. Перед важными решениями сверяйтесь с
              актуальной редакцией закона и консультируйтесь с юристом — многие консультации бесплатны (МФЦ
              «Мои документы», Госуслуги, правовые клиники при вузах).
            </p>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-navy-900/10 bg-paper">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} ПравоПросто · Юридический анализ простым языком
          </p>
        </div>
      </footer>
    </div>
  );
}
