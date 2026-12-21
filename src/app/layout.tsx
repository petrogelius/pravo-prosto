import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ПравоПросто — юридический анализ простым языком",
    template: "%s · ПравоПросто",
  },
  description:
    "Опишите свою юридическую ситуацию — и получите разбор человеческим языком: что говорит закон, какие документы собрать, какие сроки не пропустить и куда обращаться.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-cream font-sans text-slate-900 antialiased">{children}</body>
    </html>
  );
}
