import { ArrowDownLeft, ArrowUpRight, ChevronDown, ChevronRight, ChevronLeft, Crown, Wallet } from "lucide-react";
import {
  CURRENCIES,
  buildSummaryWhatsAppMessage,
  buildWhatsAppUrl,
  formatCurrency,
  getCurrencyMeta,
  type CurrencyCode,
  type DateRange,
  type FinancialSummary,
  type Language,
} from "../utils/finance";
import { FREE_LIMIT } from "../config";
import { TRANSLATIONS } from "../utils/i18n";
import type { PaywallReason } from "./PaywallModal";
import { ProBadge } from "./ProBadge";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface ProfitHeroProps {
  summary: FinancialSummary;
  dateRange: DateRange;
  currency: CurrencyCode;
  language: Language;
  aiScansUsed: number;
  isPro: boolean;
  onChangeCurrency: (code: CurrencyCode) => void;
  onOpenPaywall: (reason?: PaywallReason) => void;
  onOpenParties: () => void;
}

export function ProfitHero({
  summary,
  dateRange,
  currency,
  language,
  aiScansUsed,
  isPro,
  onChangeCurrency,
  onOpenPaywall,
  onOpenParties,
}: ProfitHeroProps) {
  const t = TRANSLATIONS[language];
  const meta = getCurrencyMeta(currency);
  const isPositive = summary.netProfit > 0;
  const isNegative = summary.netProfit < 0;
  const remaining = Math.max(0, FREE_LIMIT - aiScansUsed);

  const absNet = Math.abs(summary.netProfit);
  const netDigits = absNet.toLocaleString("en-US", {
    minimumFractionDigits: Math.abs(absNet - Math.round(absNet)) < 0.005 ? 0 : 2,
    maximumFractionDigits: Math.abs(absNet - Math.round(absNet)) < 0.005 ? 0 : 2,
  });
  const netSign = isNegative ? "−" : isPositive ? "+" : "";

  const heroGlowClass = isPositive
    ? "from-emerald-500/[0.16] via-teal-500/[0.08] to-[#0E151B]/80 border-emerald-400/25 shadow-emerald-950/50"
    : isNegative
    ? "from-rose-600/[0.18] via-amber-700/[0.10] to-[#191112]/85 border-rose-400/25 shadow-rose-950/50"
    : "from-white/[0.06] via-stone-900/40 to-[#141110]/70 border-white/[0.1] shadow-black/40";

  const profitTextClass = isPositive
    ? "text-emerald-300"
    : isNegative
    ? "text-rose-300"
    : "text-[#F7F3ED]";

  const stateLabel = isPositive
    ? t.profitBadge
    : isNegative
    ? t.lossBadge
    : t.evenBadge;

  const waHref = buildWhatsAppUrl(
    undefined,
    buildSummaryWhatsAppMessage(summary, dateRange, currency, language)
  );

  const ChevronIcon = language === "ur" ? ChevronLeft : ChevronRight;

  return (
    <section
      aria-label={t.periodNetProfit[dateRange]}
      className={`relative overflow-hidden rounded-3xl border bg-gradient-to-br p-5 sm:p-6 shadow-2xl backdrop-blur-xl transition-colors duration-300 ${heroGlowClass}`}
    >
      {/* Top row: Label + WhatsApp Share + Currency Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-stone-300">
            <span className="truncate">
              {isNegative ? t.periodNetLoss[dateRange] : t.periodNetProfit[dateRange]}
            </span>
            <span aria-hidden="true" className="text-stone-500">·</span>
            <span
              className={
                isPositive
                  ? "text-emerald-300"
                  : isNegative
                  ? "text-rose-300"
                  : "text-stone-400"
              }
            >
              {stateLabel}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isPro ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.whatsappSummary}
              title={t.whatsappSummary}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#25D366]/30 bg-[#25D366]/14 text-[#4ADE80] transition-colors hover:bg-[#25D366]/24 focus-visible:outline-2 focus-visible:outline-emerald-400"
            >
              <WhatsAppIcon className="h-4.5 w-4.5" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onOpenPaywall("whatsapp")}
              aria-label={`${t.whatsappSummary} (${t.proBadge})`}
              title={`${t.whatsappSummary} (${t.proBadge})`}
              data-testid="hero-whatsapp-locked"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-400/25 bg-black/35 px-2.5 text-stone-300 transition-colors hover:border-amber-400/45 hover:bg-amber-500/10 focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#4ADE80]/80" />
              <ProBadge label={t.proBadge} compact />
            </button>
          )}

          <div className="relative">
            <label className="sr-only" htmlFor="hero-currency-select">
              {t.currency}
            </label>
            <select
              id="hero-currency-select"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
              className={`min-h-[40px] cursor-pointer appearance-none rounded-xl border border-white/12 bg-black/35 py-1.5 text-xs sm:text-sm font-medium text-[#F4F1EC] outline-none transition-colors hover:bg-black/50 focus-visible:border-amber-400 ${
                language === "ur" ? "pl-8 pr-3.5" : "pl-3.5 pr-8"
              }`}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-[#121620] text-[#F4F1EC]">
                  {c.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 ${
                language === "ur" ? "left-2.5" : "right-2.5"
              }`}
            />
          </div>
        </div>
      </div>

      {/* Main Net Profit figure */}
      <div className="mt-4">
        <p
          data-testid="today-net-profit"
          dir="ltr"
          className={`inline-flex items-baseline gap-2 leading-none ${profitTextClass}`}
        >
          <span className="text-xl sm:text-2xl font-semibold tracking-tight opacity-85">
            {netSign}
            {currency === "PKR" ? "PKR" : meta.symbol}
          </span>
          <span className="font-mono text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
            {netDigits}
          </span>
        </p>
      </div>

      {/* Subtle scan quota line */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5 text-xs text-stone-300">
        {isPro ? (
          <span className="flex items-center gap-1.5 font-medium text-amber-300">
            <Crown className="h-3.5 w-3.5" aria-hidden="true" />
            {t.proActive}
          </span>
        ) : (
          <span
            data-testid="free-scans-counter"
            className="tabular-nums text-stone-300"
          >
            {t.freeScansLeft(remaining, FREE_LIMIT)}
          </span>
        )}
        {!isPro && (
          <button
            type="button"
            onClick={() => onOpenPaywall("limit")}
            className="min-h-[32px] font-semibold text-amber-400 underline-offset-4 hover:text-amber-300 hover:underline focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap"
          >
            {t.upgrade}
          </button>
        )}
      </div>

      {/* Side-by-side Income (+) and Expenses (-) */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-black/25 p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-300">
            <ArrowDownLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.income} (+)</span>
          </div>
          <p
            data-testid="today-income"
            dir="ltr"
            className="mt-1.5 inline-flex items-baseline gap-1.5 text-[#F7F3ED] truncate"
          >
            <span className="text-xs sm:text-sm font-medium text-stone-400">
              {currency === "PKR" ? "PKR" : meta.symbol}
            </span>
            <span className="font-mono text-lg sm:text-2xl font-semibold tabular-nums">
              {summary.income.toLocaleString("en-US", {
                minimumFractionDigits: Math.abs(summary.income - Math.round(summary.income)) < 0.005 ? 0 : 2,
                maximumFractionDigits: Math.abs(summary.income - Math.round(summary.income)) < 0.005 ? 0 : 2,
              })}
            </span>
          </p>
        </div>

        <div className="rounded-2xl bg-black/25 p-3.5 sm:p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-rose-300">
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.expenses} (−)</span>
          </div>
          <p
            data-testid="today-expenses"
            dir="ltr"
            className="mt-1.5 inline-flex items-baseline gap-1.5 text-[#F7F3ED] truncate"
          >
            <span className="text-xs sm:text-sm font-medium text-stone-400">
              {currency === "PKR" ? "PKR" : meta.symbol}
            </span>
            <span className="font-mono text-lg sm:text-2xl font-semibold tabular-nums">
              {summary.expenses.toLocaleString("en-US", {
                minimumFractionDigits: Math.abs(summary.expenses - Math.round(summary.expenses)) < 0.005 ? 0 : 2,
                maximumFractionDigits: Math.abs(summary.expenses - Math.round(summary.expenses)) < 0.005 ? 0 : 2,
              })}
            </span>
          </p>
        </div>
      </div>

      {/* Pending Credit (Udhar to Collect) Card */}
      <button
        type="button"
        onClick={onOpenParties}
        data-testid="pending-credit-card"
        className={`mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
          summary.pendingCredit > 0
            ? "border-amber-400/35 bg-gradient-to-r from-amber-500/[0.16] via-orange-500/[0.08] to-black/30 hover:border-amber-400/55"
            : "border-white/[0.08] bg-black/25 hover:bg-black/35"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden="true"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              summary.pendingCredit > 0
                ? "bg-amber-400/20 text-amber-300"
                : "bg-white/[0.06] text-stone-400"
            }`}
          >
            <Wallet className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-amber-100/95">
              {t.pendingCreditTitle}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-stone-400">
              <span>
                {summary.pendingCount > 0
                  ? t.pendingEntriesCount(summary.pendingCount)
                  : t.allSettled}
              </span>
              {summary.pendingPayables > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t.pendingPayableNote(
                      formatCurrency(summary.pendingPayables, currency)
                    )}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            dir="ltr"
            className={`font-mono text-base sm:text-lg font-bold tabular-nums whitespace-nowrap ${
              summary.pendingCredit > 0 ? "text-amber-300" : "text-stone-300"
            }`}
          >
            {formatCurrency(summary.pendingCredit, currency)}
          </span>
          <ChevronIcon className="h-4 w-4 text-stone-400" aria-hidden="true" />
        </div>
      </button>
    </section>
  );
}
