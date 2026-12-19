import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Phone, Search, Users } from "lucide-react";
import {
  buildPartyReminderMessage,
  buildWhatsAppUrl,
  formatCurrency,
  groupTransactionsByParty,
  type CurrencyCode,
  type Language,
  type Transaction,
  type TransactionType,
} from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import type { PaywallReason } from "./PaywallModal";
import { ProBadge } from "./ProBadge";
import { TransactionList } from "./TransactionList";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface PartiesViewProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  language: Language;
  isPro: boolean;
  onRequirePro: (reason: PaywallReason) => void;
  onRecordPayment: (partyKey: string, amount: number, targetType: TransactionType) => void;
  onUpdatePartyPhone: (partyKey: string, phone: string) => void;
  onMarkPaid: (id: string) => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
  onAddManual: () => void;
}

export function PartiesView({
  transactions,
  currency,
  language,
  isPro,
  onRequirePro,
  onRecordPayment,
  onUpdatePartyPhone,
  onMarkPaid,
  onEdit,
  onDelete,
  onAddManual,
}: PartiesViewProps) {
  const t = TRANSLATIONS[language];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "receivable" | "payable">("all");
  const [selectedPartyKey, setSelectedPartyKey] = useState<string | null>(null);
  const [paymentInput, setPaymentInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [editingPhone, setEditingPhone] = useState(false);

  const parties = useMemo(
    () => groupTransactionsByParty(transactions),
    [transactions]
  );

  const filteredParties = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parties.filter((p) => {
      if (filter === "receivable" && p.receivableDue <= 0) return false;
      if (filter === "payable" && p.payableDue <= 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q)
      );
    });
  }, [parties, query, filter]);

  const totalToCollect = useMemo(
    () => parties.reduce((acc, p) => acc + p.receivableDue, 0),
    [parties]
  );

  const selectedParty = selectedPartyKey
    ? parties.find((p) => p.key === selectedPartyKey) ?? null
    : null;

  const BackIcon = language === "ur" ? ArrowRight : ArrowLeft;

  if (selectedParty) {
    const hasReceivable = selectedParty.receivableDue > 0;
    const hasPayable = selectedParty.payableDue > 0;
    const targetType: TransactionType = hasReceivable ? "income" : "expense";
    const maxPayableHere = hasReceivable
      ? selectedParty.receivableDue
      : selectedParty.payableDue;

    const waMessage = buildPartyReminderMessage(selectedParty, currency, language);
    const waHref = buildWhatsAppUrl(selectedParty.phone, waMessage);

    const handlePaymentSubmit = (e: FormEvent) => {
      e.preventDefault();
      const val = Number(paymentInput);
      if (!Number.isFinite(val) || val <= 0) return;
      onRecordPayment(selectedParty.key, val, targetType);
      setPaymentInput("");
    };

    const handleSavePhone = (e: FormEvent) => {
      e.preventDefault();
      onUpdatePartyPhone(selectedParty.key, phoneInput.trim());
      setEditingPhone(false);
    };

    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => {
            setSelectedPartyKey(null);
            setEditingPhone(false);
            setPaymentInput("");
          }}
          className="flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-stone-300 transition-colors hover:text-white"
        >
          <BackIcon className="h-4 w-4" />
          <span>{t.backToParties}</span>
        </button>

        {/* Party Detail Summary Card */}
        <section className="glass-surface rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-[#F7F3ED] truncate">
                {selectedParty.name}
              </h1>
              <div className="mt-1 flex items-center gap-2 text-xs text-stone-400">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                {selectedParty.phone ? (
                  <span className="font-mono text-stone-300">{selectedParty.phone}</span>
                ) : (
                  <span>{t.customerPhone}</span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setPhoneInput(selectedParty.phone);
                    setEditingPhone((prev) => !prev);
                  }}
                  className="text-amber-300 hover:underline"
                >
                  {editingPhone ? t.cancel : language === "ur" ? "ترمیم" : "Edit"}
                </button>
              </div>
            </div>

            {isPro ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#25D366]/35 bg-[#25D366]/15 px-4 text-xs sm:text-sm font-semibold text-[#6EF2A0] transition-colors hover:bg-[#25D366]/25 whitespace-nowrap"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>{t.whatsappReminder}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onRequirePro("whatsapp")}
                className="flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-400/30 bg-black/35 px-3.5 text-xs sm:text-sm font-semibold text-amber-100 transition-colors hover:bg-amber-500/12 whitespace-nowrap"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#4ADE80]/85" />
                <span>{t.whatsappReminder}</span>
                <ProBadge label={t.proBadge} compact />
              </button>
            )}
          </div>

          {editingPhone && (
            <form onSubmit={handleSavePhone} className="flex items-center gap-2">
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+92 300 1234567"
                aria-label={t.customerPhone}
                className="min-h-[42px] flex-1 rounded-xl border border-white/12 bg-black/35 px-3 text-sm text-[#F7F3ED] outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="min-h-[42px] rounded-xl bg-amber-500/25 px-4 text-xs font-semibold text-amber-200 hover:bg-amber-500/35"
              >
                {t.savePhone}
              </button>
            </form>
          )}

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl bg-black/25 p-3">
              <p className="text-[11px] text-stone-400 truncate">{t.totalBusiness}</p>
              <p className="mt-1 font-mono text-sm sm:text-lg font-semibold text-[#F7F3ED] tabular-nums truncate">
                {formatCurrency(selectedParty.totalBusiness, currency, { compact: true })}
              </p>
            </div>
            <div className="rounded-2xl bg-black/25 p-3">
              <p className="text-[11px] text-stone-400 truncate">{t.totalPaid}</p>
              <p className="mt-1 font-mono text-sm sm:text-lg font-semibold text-emerald-300 tabular-nums truncate">
                {formatCurrency(selectedParty.totalPaid, currency, { compact: true })}
              </p>
            </div>
            <div className="rounded-2xl bg-black/25 p-3">
              <p className="text-[11px] text-stone-400 truncate">
                {selectedParty.remainingDue < 0 ? t.remainingPayable : t.remainingDue}
              </p>
              <p
                className={`mt-1 font-mono text-sm sm:text-lg font-semibold tabular-nums truncate ${
                  selectedParty.remainingDue > 0
                    ? "text-amber-300"
                    : selectedParty.remainingDue < 0
                    ? "text-rose-300"
                    : "text-emerald-300"
                }`}
              >
                {formatCurrency(Math.abs(selectedParty.remainingDue), currency, {
                  compact: true,
                })}
              </p>
            </div>
          </div>

          {/* Partial Payment Form */}
          {(hasReceivable || hasPayable) && (
            <div className="rounded-2xl border border-amber-400/20 bg-amber-500/[0.06] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-amber-200">
                  {t.recordPayment}
                </p>
                <button
                  type="button"
                  onClick={() => onRecordPayment(selectedParty.key, maxPayableHere, targetType)}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 whitespace-nowrap"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{t.markAllPaid}</span>
                </button>
              </div>
              <form onSubmit={handlePaymentSubmit} className="flex items-center gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0"
                  max={maxPayableHere}
                  value={paymentInput}
                  onChange={(e) => setPaymentInput(e.target.value)}
                  placeholder={`${t.paymentAmountPlaceholder} (${formatCurrency(maxPayableHere, currency)})`}
                  aria-label={t.recordPayment}
                  className="min-h-[42px] flex-1 rounded-xl border border-white/12 bg-black/35 px-3 font-mono text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  disabled={!paymentInput || Number(paymentInput) <= 0}
                  className="min-h-[42px] shrink-0 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 text-xs sm:text-sm font-semibold text-[#160F08] disabled:opacity-40 whitespace-nowrap"
                >
                  {t.applyPayment}
                </button>
              </form>
            </div>
          )}
        </section>

        {/* Party Transactions */}
        <section className="glass-surface rounded-3xl p-4 sm:p-5">
          <h2 className="pb-2 text-base font-semibold text-[#F7F3ED] border-b border-white/[0.07]">
            {t.partyLedgerTitle}
          </h2>
          <div className="mt-1">
            <TransactionList
              transactions={selectedParty.transactions}
              currency={currency}
              language={language}
              showDate
              isPro={isPro}
              onRequirePro={onRequirePro}
              onMarkPaid={onMarkPaid}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F7F3ED]">
            {t.partiesTitle}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-stone-400">
            {t.partiesSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddManual}
          className="min-h-[44px] rounded-xl border border-amber-400/35 bg-amber-500/15 px-4 text-xs sm:text-sm font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
        >
          + {t.manualEntry}
        </button>
      </div>

      {/* Total Udhar summary */}
      {parties.length > 0 && (
        <div className="glass-surface flex items-center justify-between gap-3 rounded-2xl border-amber-400/20 bg-gradient-to-r from-amber-500/[0.12] to-transparent p-4">
          <span className="text-xs sm:text-sm font-medium text-amber-100">
            {t.pendingCreditTitle}
          </span>
          <span className="font-mono text-lg sm:text-xl font-bold text-amber-300 tabular-nums">
            {formatCurrency(totalToCollect, currency)}
          </span>
        </div>
      )}

      {/* Search & Filter */}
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
            placeholder={t.partiesSearchPlaceholder}
            aria-label={t.partiesSearchPlaceholder}
            className={`min-h-[44px] w-full rounded-2xl border border-white/12 bg-black/30 py-2 text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400/70 ${
              language === "ur" ? "pr-10 pl-3.5" : "pl-10 pr-3.5"
            }`}
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-black/35 p-1 w-fit">
          {(["all", "receivable", "payable"] as const).map((val) => {
            const label =
              val === "all"
                ? t.all
                : val === "receivable"
                ? t.filterReceivable
                : t.filterPayable;
            const active = filter === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => setFilter(val)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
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
      </div>

      {/* Party List */}
      <section className="glass-surface rounded-3xl p-4 sm:p-5">
        {parties.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-stone-400"
            >
              <Users className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#F4F1EC]">
              {t.noPartiesTitle}
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-stone-400">
              {t.noPartiesBody}
            </p>
          </div>
        ) : filteredParties.length === 0 ? (
          <p className="py-10 text-center text-sm text-stone-400">
            {t.noFilterMatches}
          </p>
        ) : (
          <ul className="divide-y divide-white/[0.07]">
            {filteredParties.map((party) => {
              const waHref = buildWhatsAppUrl(
                party.phone,
                buildPartyReminderMessage(party, currency, language)
              );
              return (
                <li
                  key={party.key}
                  className="flex min-h-[72px] items-center justify-between gap-3 py-3"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPartyKey(party.key)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-start rounded-xl p-1 transition-colors hover:bg-white/[0.03]"
                  >
                    <div
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-sm font-bold text-amber-300"
                    >
                      {party.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm sm:text-base font-semibold text-[#F7F3ED]">
                        {party.name}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-stone-400">
                        <span>
                          {t.totalBusiness}:{" "}
                          <span className="font-mono text-stone-300 tabular-nums">
                            {formatCurrency(party.totalBusiness, currency, { compact: true })}
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {party.pendingCount > 0
                            ? t.pendingEntriesCount(party.pendingCount)
                            : t.allSettled}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-2">
                    <div className="text-end">
                      <p
                        className={`font-mono text-sm sm:text-base font-semibold tabular-nums whitespace-nowrap ${
                          party.remainingDue > 0
                            ? "text-amber-300"
                            : party.remainingDue < 0
                            ? "text-rose-300"
                            : "text-emerald-300"
                        }`}
                      >
                        {formatCurrency(Math.abs(party.remainingDue), currency)}
                      </p>
                      <p className="text-[11px] text-stone-400 whitespace-nowrap">
                        {party.remainingDue > 0
                          ? t.remainingDue
                          : party.remainingDue < 0
                          ? t.remainingPayable
                          : t.allSettled}
                      </p>
                    </div>
                    {isPro ? (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t.whatsappReminder}: ${party.name}`}
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[#25D366]/15 text-[#4ADE80] transition-colors hover:bg-[#25D366]/25"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRequirePro("whatsapp")}
                        aria-label={`${t.whatsappReminder}: ${party.name} (${t.proBadge})`}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-amber-400/25 bg-black/35 px-2 text-[#4ADE80]/80 transition-colors hover:border-amber-400/45 hover:bg-amber-500/10"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        <ProBadge label={t.proBadge} compact />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
