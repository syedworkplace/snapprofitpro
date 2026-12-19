import type { DateRange, Language } from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import type { PaywallReason } from "./PaywallModal";
import { ProBadge } from "./ProBadge";

interface DateRangeBarProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  language: Language;
  isPro: boolean;
  onRequirePro: (reason: PaywallReason) => void;
}

const RANGES: DateRange[] = ["today", "week", "month", "all"];
const PRO_RANGES: ReadonlySet<DateRange> = new Set(["month", "all"]);

export function DateRangeBar({
  value,
  onChange,
  language,
  isPro,
  onRequirePro,
}: DateRangeBarProps) {
  const t = TRANSLATIONS[language];

  return (
    <div
      role="tablist"
      aria-label="Date range filter"
      className="grid grid-cols-4 items-stretch gap-1 rounded-2xl border border-white/[0.08] bg-black/30 p-1 backdrop-blur-md"
    >
      {RANGES.map((range) => {
        const locked = !isPro && PRO_RANGES.has(range);
        const active = value === range && !locked;
        return (
          <button
            key={range}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              if (locked) {
                onRequirePro("dateRange");
                return;
              }
              onChange(range);
            }}
            className={`inline-flex min-h-[42px] flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 rounded-xl px-1 sm:px-3 py-1.5 text-[11px] sm:text-sm font-medium leading-tight transition-all duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-400 ${
              active
                ? "bg-gradient-to-r from-amber-400/20 to-orange-500/20 text-amber-200 border border-amber-400/35 shadow-sm"
                : locked
                ? "text-stone-400 border border-transparent hover:text-amber-200 hover:bg-amber-500/[0.08]"
                : "text-stone-400 border border-transparent hover:text-stone-200 hover:bg-white/[0.04]"
            }`}
          >
            <span>{t.periodLabels[range]}</span>
            {locked && <ProBadge label={t.proBadge} compact />}
          </button>
        );
      })}
    </div>
  );
}
