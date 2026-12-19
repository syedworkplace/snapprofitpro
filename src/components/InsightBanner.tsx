import { AlertCircle, Lightbulb, TrendingUp } from "lucide-react";
import type { Language, ProfitInsight } from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";

interface InsightBannerProps {
  insight: ProfitInsight;
  language: Language;
}

export function InsightBanner({ insight, language }: InsightBannerProps) {
  const t = TRANSLATIONS[language];

  const toneClasses =
    insight.tone === "positive"
      ? "border-emerald-400/25 from-emerald-500/[0.12] via-teal-500/[0.06] to-transparent text-emerald-100"
      : insight.tone === "warning"
      ? "border-amber-400/30 from-amber-500/[0.14] via-orange-500/[0.06] to-transparent text-amber-100"
      : "border-white/[0.09] from-white/[0.06] via-white/[0.02] to-transparent text-stone-200";

  const iconClass =
    insight.tone === "positive"
      ? "text-emerald-300"
      : insight.tone === "warning"
      ? "text-amber-300"
      : "text-amber-200/80";

  const Icon =
    insight.tone === "positive"
      ? TrendingUp
      : insight.tone === "warning"
      ? AlertCircle
      : Lightbulb;

  return (
    <div
      data-testid="smart-profit-insight"
      className={`flex items-center gap-3 rounded-2xl border bg-gradient-to-r px-4 py-3 backdrop-blur-xl ${toneClasses}`}
    >
      <div
        aria-hidden="true"
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black/30 ${iconClass}`}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1 text-xs sm:text-sm leading-snug">
        <span className="font-semibold text-[#F7F3ED]">{t.smartInsightLabel}</span>
        <span aria-hidden="true" className="mx-1.5 text-stone-500">·</span>
        <span className="text-stone-200/95">{insight.message}</span>
      </div>
    </div>
  );
}
