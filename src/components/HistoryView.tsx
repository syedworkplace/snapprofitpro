import { useMemo, useState } from "react";
import { ChevronDown, Download, Search } from "lucide-react";
import {
  CATEGORIES,
  buildTransactionsCsv,
  filterTransactions,
  type CurrencyCode,
  type Language,
  type PaymentStatus,
  type Transaction,
  type TransactionCategory,
  type TransactionType,
} from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import type { PaywallReason } from "./PaywallModal";
import { ProBadge } from "./ProBadge";
import { TransactionList } from "./TransactionList";

interface HistoryViewProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  language: Language;
  isPro: boolean;
  onRequirePro: (reason: PaywallReason) => void;
  onMarkPaid: (id: string) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

export function HistoryView({
  transactions,
  currency,
  language,
  isPro,
  onRequirePro,
  onMarkPaid,
  onEdit,
  onDelete,
}: HistoryViewProps) {
  const t = TRANSLATIONS[language];
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TransactionType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<TransactionCategory | "all">("all");

  const filtered = useMemo(
    () =>
      filterTransactions(transactions, {
        query,
        type: typeFilter,
        status: statusFilter,
        category: categoryFilter,
      }),
    [transactions, query, typeFilter, statusFilter, categoryFilter]
  );

  const handleExportCsv = () => {
    if (!isPro) {
      onRequirePro("csv");
      return;
    }
    if (transactions.length === 0) return;
    const csv = buildTransactionsCsv(
      filtered.length > 0 ? filtered : transactions,
      currency
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `snapprofit-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F7F3ED]">
            {t.historyTitle}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-stone-400">
            {t.historySubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={isPro && transactions.length === 0}
          data-testid="export-csv-btn"
          className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 disabled:opacity-40 whitespace-nowrap ${
            isPro
              ? "border-amber-400/30 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
              : "border-amber-400/30 bg-black/35 text-amber-100 hover:bg-amber-500/12"
          }`}
        >
          <Download className="h-4 w-4" />
          <span>{t.exportCsv}</span>
          {!isPro && <ProBadge label={t.proBadge} compact />}
        </button>
      </div>

      {/* Search & Filters */}
      <div className="glass-surface rounded-3xl p-4 space-y-3">
        <div className="relative">
          <Search
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 ${
              language === "ur" ? "right-3.5" : "left-3.5"
            }`}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className={`min-h-[44px] w-full rounded-2xl border border-white/12 bg-black/30 py-2 text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400/70 ${
              language === "ur" ? "pr-10 pl-3.5" : "pl-10 pr-3.5"
            }`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented type filter */}
            <div className="flex items-center gap-1 rounded-xl bg-black/35 p-1">
              {(["all", "income", "expense"] as const).map((val) => {
                const label =
                  val === "all"
                    ? t.all
                    : val === "income"
                    ? t.income
                    : t.expenses;
                const active = typeFilter === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTypeFilter(val)}
                    className={`min-h-[36px] rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? "bg-white/14 text-[#F7F3ED]"
                        : "text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Payment status filter */}
            <div className="flex items-center gap-1 rounded-xl bg-black/35 p-1">
              {(["all", "paid", "pending"] as const).map((val) => {
                const label =
                  val === "all"
                    ? t.all
                    : val === "paid"
                    ? t.paidLabel
                    : t.pendingLabel;
                const active = statusFilter === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setStatusFilter(val)}
                    className={`min-h-[36px] rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? val === "pending"
                          ? "bg-amber-500/25 text-amber-200"
                          : "bg-white/14 text-[#F7F3ED]"
                        : "text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <label className="sr-only" htmlFor="history-category-filter">
              Category filter
            </label>
            <select
              id="history-category-filter"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as TransactionCategory | "all")
              }
              className={`min-h-[40px] cursor-pointer appearance-none rounded-xl border border-white/12 bg-black/35 py-1.5 text-xs font-medium text-[#F4F1EC] outline-none focus-visible:border-amber-400 ${
                language === "ur" ? "pl-8 pr-3.5" : "pl-3.5 pr-8"
              }`}
            >
              <option value="all" className="bg-[#121620]">
                {t.all}
              </option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[#121620]">
                  {t.categories[cat]}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className={`pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400 ${
                language === "ur" ? "left-2.5" : "right-2.5"
              }`}
            />
          </div>
        </div>
      </div>

      {/* Results List */}
      <section className="glass-surface rounded-3xl p-4 sm:p-5">
        {transactions.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-base font-medium text-[#F4F1EC]">
              {t.noHistoryTitle}
            </p>
            <p className="mx-auto mt-1.5 max-w-sm text-xs sm:text-sm text-stone-400">
              {t.noHistoryBody}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-stone-400">
            {t.noFilterMatches}
          </p>
        ) : (
          <TransactionList
            transactions={filtered}
            currency={currency}
            language={language}
            showDate
            isPro={isPro}
            onRequirePro={onRequirePro}
            onMarkPaid={onMarkPaid}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        )}
      </section>
    </div>
  );
}
