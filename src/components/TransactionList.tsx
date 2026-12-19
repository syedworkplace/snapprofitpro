import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import {
  buildTransactionWhatsAppMessage,
  buildWhatsAppUrl,
  formatCurrency,
  getTransactionRemaining,
  type CurrencyCode,
  type Language,
  type Transaction,
} from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import type { PaywallReason } from "./PaywallModal";
import { ProBadge } from "./ProBadge";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface TransactionListProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  language: Language;
  showDate?: boolean;
  isPro?: boolean;
  onRequirePro?: (reason: PaywallReason) => void;
  onMarkPaid?: (id: string) => void;
  onEdit?: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

export function TransactionList({
  transactions,
  currency,
  language,
  showDate = false,
  isPro = false,
  onRequirePro,
  onMarkPaid,
  onEdit,
  onDelete,
}: TransactionListProps) {
  const t = TRANSLATIONS[language];
  const locale = language === "ur" ? "ur-PK" : "en-US";

  return (
    <ul className="divide-y divide-white/[0.07]">
      {transactions.map((tx) => {
        const isIncome = tx.type === "income";
        const remaining = getTransactionRemaining(tx);
        const isPending = remaining > 0;
        const isPartial = isPending && tx.paidAmount > 0;

        const dt = new Date(tx.createdAt);
        const timeStr = Number.isNaN(dt.getTime())
          ? ""
          : dt.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
        const dateStr =
          showDate && !Number.isNaN(dt.getTime())
            ? dt.toLocaleDateString(locale, { month: "short", day: "numeric" })
            : "";

        const sourceLabel =
          tx.source === "voice"
            ? t.sourceVoice
            : tx.source === "receipt"
            ? t.sourceReceipt
            : tx.source === "manual"
            ? t.sourceManual
            : tx.source === "bill"
            ? t.sourceBill
            : t.sourceText;

        const waHref = buildWhatsAppUrl(
          tx.partyPhone,
          buildTransactionWhatsAppMessage(tx, currency, language)
        );

        return (
          <li
            key={tx.id}
            className="flex flex-col gap-2 py-3 px-1 transition-colors hover:bg-white/[0.02] rounded-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <div
                  aria-hidden="true"
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isPending
                      ? "bg-amber-500/18 text-amber-300"
                      : isIncome
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-rose-500/15 text-rose-300"
                  }`}
                >
                  {isIncome ? (
                    <ArrowDownLeft className="h-4.5 w-4.5" />
                  ) : (
                    <ArrowUpRight className="h-4.5 w-4.5" />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm sm:text-base font-medium text-[#F7F3ED]">
                    {tx.title}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-stone-400">
                    {tx.partyName && (
                      <>
                        <span className="font-medium text-amber-200/90">
                          {tx.partyName}
                        </span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span>{t.categories[tx.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sourceLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className={isPending ? "text-amber-300 font-medium" : "text-emerald-300/80"}>
                      {isPartial
                        ? `${t.partialLabel} · ${t.dueLabel} ${formatCurrency(remaining, currency)}`
                        : isPending
                        ? t.pendingLabel
                        : t.paidLabel}
                    </span>
                    {dateStr && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{dateStr}</span>
                      </>
                    )}
                    {timeStr && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{timeStr}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <span
                className={`shrink-0 font-mono text-sm sm:text-base font-semibold tabular-nums whitespace-nowrap ${
                  isPending
                    ? "text-amber-300"
                    : isIncome
                    ? "text-emerald-300"
                    : "text-rose-300"
                }`}
              >
                {formatCurrency(isIncome ? tx.amount : -tx.amount, currency, {
                  showSign: isIncome,
                })}
              </span>
            </div>

            {/* Clean action row: Mark Paid (if pending), WhatsApp Share, Edit, Delete */}
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              {isPending && onMarkPaid && (
                <button
                  type="button"
                  onClick={() => onMarkPaid(tx.id)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/18 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/28 whitespace-nowrap"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{t.markPaid}</span>
                </button>
              )}

              {isPro ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.whatsappShare}: ${tx.title}`}
                  title={t.whatsappShare}
                  className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl bg-[#25D366]/14 text-[#4ADE80] transition-colors hover:bg-[#25D366]/24"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onRequirePro?.("whatsapp")}
                  aria-label={`${t.whatsappShare}: ${tx.title} (${t.proBadge})`}
                  title={`${t.whatsappShare} (${t.proBadge})`}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-amber-400/25 bg-black/30 px-2 text-[#4ADE80]/80 transition-colors hover:border-amber-400/45 hover:bg-amber-500/10"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  <ProBadge label={t.proBadge} compact />
                </button>
              )}

              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(tx)}
                  aria-label={`${t.editEntry}: ${tx.title}`}
                  className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl text-stone-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => onDelete(tx.id)}
                aria-label={`${t.deleteEntry}: ${tx.title}`}
                className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl text-stone-500 transition-colors hover:bg-rose-500/15 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
