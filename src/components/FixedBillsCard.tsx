import { useState, type FormEvent } from "react";
import { CalendarClock, Check, Plus, Trash2 } from "lucide-react";
import {
  formatCurrency,
  getLocalMonthKey,
  type CurrencyCode,
  type FixedBill,
  type Language,
  type TransactionCategory,
} from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import type { PaywallReason } from "./PaywallModal";
import { ProBadge } from "./ProBadge";

interface FixedBillsCardProps {
  bills: FixedBill[];
  currency: CurrencyCode;
  language: Language;
  compact?: boolean;
  isPro: boolean;
  onRequirePro: (reason: PaywallReason) => void;
  onAddBill: (title: string, amount: number, category: TransactionCategory) => void;
  onLogBill: (bill: FixedBill) => void;
  onDeleteBill: (id: string) => void;
}

export function FixedBillsCard({
  bills,
  currency,
  language,
  compact = false,
  isPro,
  onRequirePro,
  onAddBill,
  onLogBill,
  onDeleteBill,
}: FixedBillsCardProps) {
  const t = TRANSLATIONS[language];
  const currentMonth = getLocalMonthKey(new Date());

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<TransactionCategory>("Bills");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isPro) {
      onRequirePro("fixedBills");
      return;
    }
    const cleaned = title.trim();
    const num = Number(amount);
    if (!cleaned || !Number.isFinite(num) || num <= 0) return;
    onAddBill(cleaned, Math.round(num * 100) / 100, category);
    setTitle("");
    setAmount("");
  };

  return (
    <section
      aria-label={t.fixedBillsTitle}
      className={
        compact
          ? "space-y-3"
          : "glass-surface rounded-3xl p-5 space-y-4"
      }
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {!compact && (
            <div
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300"
            >
              <CalendarClock className="h-4.5 w-4.5" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h2
                className={
                  compact
                    ? "text-xs font-medium text-stone-400"
                    : "text-base font-semibold text-[#F7F3ED]"
                }
              >
                {t.fixedBillsTitle}
              </h2>
              {!isPro && <ProBadge label={t.proBadge} compact={compact} />}
            </div>
            {!compact && (
              <p className="text-xs text-stone-400">{t.fixedBillsSubtitle}</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick preset chips */}
      <div className="flex flex-wrap gap-1.5">
        {t.quickBillPresets.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => {
              if (!isPro) {
                onRequirePro("fixedBills");
                return;
              }
              setTitle(preset);
              setCategory(
                preset.toLowerCase().includes("salary") || preset.includes("تنخواہ")
                  ? "Other"
                  : "Bills"
              );
            }}
            className="min-h-[32px] rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-[11px] font-medium text-stone-300 transition-colors hover:bg-white/[0.1] hover:text-white whitespace-nowrap"
          >
            {preset}
          </button>
        ))}
      </div>

      {/* Add Fixed Bill form */}
      <form
        onSubmit={handleSubmit}
        className={compact ? "flex flex-col gap-2" : "flex flex-col gap-2 sm:flex-row"}
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.billNamePlaceholder}
          aria-label={t.billNamePlaceholder}
          className="min-h-[42px] w-full min-w-0 flex-1 rounded-xl border border-white/12 bg-black/35 px-3 text-xs sm:text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400"
        />
        <div className="flex gap-2">
          <input
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={t.billAmountPlaceholder}
            aria-label={t.billAmountPlaceholder}
            className={`min-h-[42px] min-w-0 rounded-xl border border-white/12 bg-black/35 px-3 font-mono text-xs sm:text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400 ${
              compact ? "flex-1" : "w-28 sm:w-32"
            }`}
          />
          <button
            type="submit"
            disabled={isPro && (!title.trim() || !amount || Number(amount) <= 0)}
            data-testid={compact ? "fixed-bills-add-compact" : "fixed-bills-add-btn"}
            className="flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-xl border border-amber-400/35 bg-amber-500/18 px-3.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/28 disabled:opacity-40 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.addBill}</span>
          </button>
        </div>
      </form>

      {/* Saved bills list */}
      {bills.length === 0 ? (
        <p className="py-3 text-center text-xs text-stone-400">
          {t.noFixedBills}
        </p>
      ) : (
        <ul className="divide-y divide-white/[0.07]">
          {bills.map((bill) => {
            const loggedThisMonth = bill.lastLoggedMonth === currentMonth;
            return (
              <li
                key={bill.id}
                className="flex min-h-[54px] items-center justify-between gap-2 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#F4F1EC]">
                    {bill.title}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-stone-400 tabular-nums">
                    <span className="font-mono text-stone-300">
                      {formatCurrency(bill.amount, currency)}
                    </span>
                    {loggedThisMonth && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <Check className="h-3 w-3" />
                          {t.loggedMonthBadge}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isPro) {
                        onRequirePro("fixedBills");
                        return;
                      }
                      onLogBill(bill);
                    }}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                      loggedThisMonth
                        ? "border border-white/12 bg-white/[0.06] text-stone-300 hover:bg-white/[0.12]"
                        : "border border-emerald-400/35 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
                    }`}
                  >
                    <span>{t.logThisMonth}</span>
                    {!isPro && <ProBadge label={t.proBadge} compact />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBill(bill.id)}
                    aria-label={`${t.deleteBill}: ${bill.title}`}
                    className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-stone-500 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
