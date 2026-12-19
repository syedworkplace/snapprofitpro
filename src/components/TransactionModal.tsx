import { useEffect, useState, type FormEvent } from "react";
import { ChevronDown, X } from "lucide-react";
import {
  CATEGORIES,
  roundMoney,
  type Language,
  type PaymentStatus,
  type Transaction,
  type TransactionCategory,
  type TransactionType,
} from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";

export interface TransactionDraft {
  id?: string;
  type: TransactionType;
  amount: number;
  title: string;
  category: TransactionCategory;
  status: PaymentStatus;
  paidAmount: number;
  partyName?: string;
  partyPhone?: string;
}

interface TransactionModalProps {
  open: boolean;
  editingTx: Transaction | null;
  language: Language;
  onClose: () => void;
  onSave: (draft: TransactionDraft) => void;
}

export function TransactionModal({
  open,
  editingTx,
  language,
  onClose,
  onSave,
}: TransactionModalProps) {
  const t = TRANSLATIONS[language];

  const [type, setType] = useState<TransactionType>("income");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<TransactionCategory>("Sales");
  const [status, setStatus] = useState<PaymentStatus>("paid");
  const [partyName, setPartyName] = useState("");
  const [partyPhone, setPartyPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingTx) {
      setType(editingTx.type);
      setTitle(editingTx.title);
      setAmount(String(editingTx.amount));
      setCategory(editingTx.category);
      setStatus(editingTx.status);
      setPartyName(editingTx.partyName ?? "");
      setPartyPhone(editingTx.partyPhone ?? "");
    } else {
      setType("income");
      setTitle("");
      setAmount("");
      setCategory("Sales");
      setStatus("pending");
      setPartyName("");
      setPartyPhone("");
    }
    setError(null);
  }, [open, editingTx]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!cleanedTitle) {
      setError(t.txFormErrorTitle);
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError(t.txFormErrorAmount);
      return;
    }

    const rounded = roundMoney(numericAmount);
    const cleanedParty = partyName.trim();
    const cleanedPhone = partyPhone.trim();

    const paidAmount =
      status === "paid"
        ? rounded
        : editingTx && editingTx.status === "pending"
        ? roundMoney(Math.min(rounded, Math.max(0, editingTx.paidAmount)))
        : 0;

    onSave({
      id: editingTx?.id,
      type,
      amount: rounded,
      title: cleanedTitle,
      category,
      status: paidAmount >= rounded - 0.005 ? "paid" : status,
      paidAmount,
      ...(cleanedParty ? { partyName: cleanedParty } : {}),
      ...(cleanedPhone ? { partyPhone: cleanedPhone } : {}),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-white/12 bg-[#12141C] p-5 sm:p-6 shadow-2xl sm:rounded-3xl max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="tx-modal-title" className="text-lg font-bold text-[#F7F3ED]">
            {editingTx ? t.txModalEditTitle : t.txModalAddTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-stone-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Type segmented toggle */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-stone-400">
              {t.txTypeLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setType("income");
                  if (!editingTx && category === "Supplies") setCategory("Sales");
                }}
                className={`min-h-[44px] rounded-xl border text-sm font-medium transition-colors ${
                  type === "income"
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/[0.08]"
                }`}
              >
                {t.income} (+)
              </button>
              <button
                type="button"
                onClick={() => {
                  setType("expense");
                  if (!editingTx && category === "Sales") setCategory("Supplies");
                }}
                className={`min-h-[44px] rounded-xl border text-sm font-medium transition-colors ${
                  type === "expense"
                    ? "border-rose-400/50 bg-rose-500/20 text-rose-200"
                    : "border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/[0.08]"
                }`}
              >
                {t.expenses} (−)
              </button>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="tx-title-input"
              className="mb-1.5 block text-xs font-medium text-stone-400"
            >
              {t.txTitleLabel}
            </label>
            <input
              id="tx-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t.txTitlePlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-white/12 bg-black/35 px-3.5 text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400"
            />
          </div>

          {/* Amount + Category */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="tx-amount-input"
                className="mb-1.5 block text-xs font-medium text-stone-400"
              >
                {t.txAmountLabel}
              </label>
              <input
                id="tx-amount-input"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="0"
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-black/35 px-3.5 font-mono text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400"
              />
            </div>

            <div className="relative">
              <label
                htmlFor="tx-category-select"
                className="mb-1.5 block text-xs font-medium text-stone-400"
              >
                {t.txCategoryLabel}
              </label>
              <select
                id="tx-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                className={`min-h-[44px] w-full appearance-none rounded-xl border border-white/12 bg-black/35 py-2 text-sm text-[#F7F3ED] outline-none focus:border-amber-400 ${
                  language === "ur" ? "pl-8 pr-3.5" : "pl-3.5 pr-8"
                }`}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-[#121620]">
                    {t.categories[c]}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-3.5 h-4 w-4 text-stone-400 ${
                  language === "ur" ? "left-2.5" : "right-2.5"
                }`}
              />
            </div>
          </div>

          {/* Payment Status */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-stone-400">
              {t.txStatusLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStatus("paid")}
                className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                  status === "paid"
                    ? "border-emerald-400/50 bg-emerald-500/18 text-emerald-200"
                    : "border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/[0.08]"
                }`}
              >
                {t.statusPaidOption}
              </button>
              <button
                type="button"
                onClick={() => setStatus("pending")}
                className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                  status === "pending"
                    ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                    : "border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/[0.08]"
                }`}
              >
                {t.statusPendingOption}
              </button>
            </div>
          </div>

          {/* Party Name + Phone */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-party-name"
                className="mb-1.5 block text-xs font-medium text-stone-400"
              >
                {t.txPartyNameLabel}
              </label>
              <input
                id="tx-party-name"
                type="text"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                placeholder={t.txPartyNamePlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-black/35 px-3.5 text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label
                htmlFor="tx-party-phone"
                className="mb-1.5 block text-xs font-medium text-stone-400"
              >
                {t.txPartyPhoneLabel}
              </label>
              <input
                id="tx-party-phone"
                type="tel"
                value={partyPhone}
                onChange={(e) => setPartyPhone(e.target.value)}
                placeholder={t.txPartyPhonePlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-black/35 px-3.5 text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] flex-1 rounded-2xl border border-white/12 bg-white/[0.05] text-sm font-medium text-stone-200 hover:bg-white/[0.1]"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[48px] flex-1 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-600 text-sm font-semibold text-[#160F08] transition-transform hover:brightness-105 active:scale-[0.985]"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
