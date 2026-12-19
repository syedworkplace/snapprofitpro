import { useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  calculateCategoryBreakdown,
  calculateDailySeries,
  calculateSummary,
  filterByDateRange,
  formatCurrency,
  type CurrencyCode,
  type DateRange,
  type FixedBill,
  type Language,
  type Transaction,
  type TransactionCategory,
  type TransactionType,
} from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import { DateRangeBar } from "./DateRangeBar";
import { FixedBillsCard } from "./FixedBillsCard";
import type { PaywallReason } from "./PaywallModal";

interface AnalyticsViewProps {
  transactions: Transaction[];
  fixedBills: FixedBill[];
  dateRange: DateRange;
  onChangeDateRange: (range: DateRange) => void;
  currency: CurrencyCode;
  language: Language;
  isPro: boolean;
  onRequirePro: (reason: PaywallReason) => void;
  onAddBill: (title: string, amount: number, category: TransactionCategory) => void;
  onLogBill: (bill: FixedBill) => void;
  onDeleteBill: (id: string) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Sales: "bg-emerald-400",
  Supplies: "bg-amber-400",
  Food: "bg-orange-400",
  Transport: "bg-sky-400",
  Bills: "bg-rose-400",
  Other: "bg-stone-400",
};

export function AnalyticsView({
  transactions,
  fixedBills,
  dateRange,
  onChangeDateRange,
  currency,
  language,
  isPro,
  onRequirePro,
  onAddBill,
  onLogBill,
  onDeleteBill,
}: AnalyticsViewProps) {
  const t = TRANSLATIONS[language];
  const [splitType, setSplitType] = useState<TransactionType>("expense");
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const periodTransactions = useMemo(
    () => filterByDateRange(transactions, dateRange),
    [transactions, dateRange]
  );

  const periodSummary = useMemo(
    () => calculateSummary(periodTransactions),
    [periodTransactions]
  );

  const chartDays =
    dateRange === "month" ? 14 : dateRange === "all" ? 14 : 7;

  const series = useMemo(
    () => calculateDailySeries(transactions, chartDays, new Date(), language),
    [transactions, chartDays, language]
  );

  const maxAbsProfit = useMemo(() => {
    const maxVal = series.reduce(
      (max, d) => Math.max(max, Math.abs(d.netProfit)),
      0
    );
    return maxVal > 0 ? maxVal : 1;
  }, [series]);

  const hasChartData = series.some((d) => d.income > 0 || d.expenses > 0);
  const selectedDay =
    series.find((d) => d.dateKey === selectedDateKey) ??
    series[series.length - 1];

  const breakdown = useMemo(
    () => calculateCategoryBreakdown(periodTransactions, splitType),
    [periodTransactions, splitType]
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F7F3ED]">
          {t.analyticsTitle}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-stone-400">
          {t.analyticsSubtitle}
        </p>
      </div>

      {/* Dynamic Date Range Filter */}
      <DateRangeBar
        value={dateRange}
        onChange={onChangeDateRange}
        language={language}
        isPro={isPro}
        onRequirePro={onRequirePro}
      />

      {/* Period Summary Strip */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="glass-surface rounded-2xl p-3 sm:p-4">
          <p className="text-[11px] sm:text-xs text-stone-400 truncate">
            {t.totalPeriodIncome}
          </p>
          <p className="mt-1 font-mono text-sm sm:text-lg font-semibold text-emerald-300 tabular-nums truncate">
            {formatCurrency(periodSummary.income, currency, { compact: true })}
          </p>
        </div>
        <div className="glass-surface rounded-2xl p-3 sm:p-4">
          <p className="text-[11px] sm:text-xs text-stone-400 truncate">
            {t.totalPeriodExpense}
          </p>
          <p className="mt-1 font-mono text-sm sm:text-lg font-semibold text-rose-300 tabular-nums truncate">
            {formatCurrency(periodSummary.expenses, currency, { compact: true })}
          </p>
        </div>
        <div className="glass-surface rounded-2xl p-3 sm:p-4">
          <p className="text-[11px] sm:text-xs text-stone-400 truncate">
            {t.totalPeriodNet}
          </p>
          <p
            className={`mt-1 font-mono text-sm sm:text-lg font-semibold tabular-nums truncate ${
              periodSummary.netProfit > 0
                ? "text-emerald-300"
                : periodSummary.netProfit < 0
                ? "text-rose-300"
                : "text-[#F7F3ED]"
            }`}
          >
            {formatCurrency(periodSummary.netProfit, currency, {
              showSign: periodSummary.netProfit > 0,
              compact: true,
            })}
          </p>
        </div>
      </div>

      {/* Profit Bar Chart & Category Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        <section className="glass-surface rounded-3xl p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#F7F3ED]">
              {t.profitTrendTitle[dateRange]}
            </h2>
            {selectedDay && hasChartData && (
              <div className="text-xs text-stone-300 tabular-nums">
                <span className="font-medium text-stone-200">{selectedDay.label}</span>
                <span className="mx-1.5 text-stone-500">·</span>
                <span
                  className={
                    selectedDay.netProfit >= 0 ? "text-emerald-300" : "text-rose-300"
                  }
                >
                  {formatCurrency(selectedDay.netProfit, currency, {
                    showSign: selectedDay.netProfit > 0,
                  })}
                </span>
              </div>
            )}
          </div>

          {!hasChartData ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <BarChart3 className="h-9 w-9 text-stone-600" aria-hidden="true" />
              <p className="mt-3 max-w-xs text-sm text-stone-400">
                {t.noChartData}
              </p>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto pb-1">
              <div
                className="grid gap-1.5 sm:gap-2"
                style={{
                  gridTemplateColumns: `repeat(${series.length}, minmax(26px, 1fr))`,
                }}
              >
                {series.map((day) => {
                  const isPos = day.netProfit > 0;
                  const isNeg = day.netProfit < 0;
                  const pct = Math.max(
                    day.netProfit === 0 ? 0 : 10,
                    Math.round((Math.abs(day.netProfit) / maxAbsProfit) * 100)
                  );
                  const isSelected = selectedDay?.dateKey === day.dateKey;

                  return (
                    <button
                      key={day.dateKey}
                      type="button"
                      onClick={() => setSelectedDateKey(day.dateKey)}
                      aria-label={`${day.label}: ${formatCurrency(day.netProfit, currency)}`}
                      className={`flex flex-col items-center rounded-xl py-2 px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                        isSelected ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <div className="flex h-24 w-full items-end justify-center">
                        {isPos && (
                          <div
                            style={{ height: `${pct}%` }}
                            className="w-full max-w-[30px] rounded-t-lg bg-gradient-to-t from-teal-500/80 to-emerald-300 transition-all duration-300"
                          />
                        )}
                      </div>

                      <div className="h-px w-full bg-white/15" aria-hidden="true" />

                      <div className="flex h-16 w-full items-start justify-center">
                        {isNeg && (
                          <div
                            style={{ height: `${pct}%` }}
                            className="w-full max-w-[30px] rounded-b-lg bg-gradient-to-b from-amber-500/80 to-rose-400 transition-all duration-300"
                          />
                        )}
                      </div>

                      <span
                        className={`mt-2 text-[10px] sm:text-[11px] font-medium whitespace-nowrap ${
                          isSelected ? "text-amber-300" : "text-stone-400"
                        }`}
                      >
                        {day.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Category Breakdown */}
        <section className="glass-surface rounded-3xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#F7F3ED]">
              {t.categoryBreakdown}
            </h2>

            <div className="flex items-center gap-1 rounded-xl bg-black/35 p-1">
              <button
                type="button"
                onClick={() => setSplitType("expense")}
                className={`min-h-[34px] rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  splitType === "expense"
                    ? "bg-white/12 text-[#F7F3ED]"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                {t.expenseSplit}
              </button>
              <button
                type="button"
                onClick={() => setSplitType("income")}
                className={`min-h-[34px] rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  splitType === "income"
                    ? "bg-white/12 text-[#F7F3ED]"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                {t.incomeSplit}
              </button>
            </div>
          </div>

          {breakdown.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-400">
              {t.noCategoryData}
            </p>
          ) : (
            <ul className="mt-5 space-y-4">
              {breakdown.map((item) => (
                <li key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-medium text-[#F4F1EC]">
                      {t.categories[item.category]}
                    </span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="font-mono font-medium text-stone-200">
                        {formatCurrency(item.total, currency)}
                      </span>
                      <span className="text-xs text-stone-400">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      style={{ width: `${Math.max(4, item.percentage)}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        CATEGORY_COLORS[item.category] ?? "bg-amber-400"
                      }`}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Fixed Monthly Bills Manager */}
      <FixedBillsCard
        bills={fixedBills}
        currency={currency}
        language={language}
        isPro={isPro}
        onRequirePro={onRequirePro}
        onAddBill={onAddBill}
        onLogBill={onLogBill}
        onDeleteBill={onDeleteBill}
      />
    </div>
  );
}
