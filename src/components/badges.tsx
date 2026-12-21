import type { RiskLevel } from "@/lib/analyzer";

const RISK_STYLES: Record<RiskLevel, { label: string; cls: string; dot: string }> = {
  high: {
    label: "Высокий риск",
    cls: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
  },
  medium: {
    label: "Средний риск",
    cls: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-500",
  },
  low: {
    label: "Низкий риск",
    cls: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
};

export function RiskBadge({ level }: { level: RiskLevel | string }) {
  const style = RISK_STYLES[level as RiskLevel] ?? RISK_STYLES.medium;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

export function TopicBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-navy-900/5 px-2.5 py-1 text-xs font-semibold text-navy-800 ring-1 ring-inset ring-navy-900/10">
      {label}
    </span>
  );
}
