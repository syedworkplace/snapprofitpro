import { useState } from "react";
import { Crown, Mail, MessageSquareHeart, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { DISPLAY_PHONE, FREE_LIMIT, OWNER_NAME, SUPPORT_EMAIL } from "../config";
import {
  CURRENCIES,
  type CurrencyCode,
  type FixedBill,
  type Language,
  type TransactionCategory,
} from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import { LEGAL_LABELS, type LegalDocType } from "../utils/legal";
import { FixedBillsCard } from "./FixedBillsCard";
import type { PaywallReason } from "./PaywallModal";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  currency: CurrencyCode;
  voiceMuted: boolean;
  aiScansUsed: number;
  isPro: boolean;
  transactionCount: number;
  fixedBills: FixedBill[];
  onChangeLanguage: (lang: Language) => void;
  onChangeCurrency: (code: CurrencyCode) => void;
  onToggleMute: () => void;
  onOpenPaywall: (reason?: PaywallReason) => void;
  onOpenFeedback: () => void;
  onOpenLegal: (doc: LegalDocType) => void;
  onClearAllData: () => void;
  onAddBill: (title: string, amount: number, category: TransactionCategory) => void;
  onLogBill: (bill: FixedBill) => void;
  onDeleteBill: (id: string) => void;
}

export function SettingsModal({
  open,
  onClose,
  language,
  currency,
  voiceMuted,
  aiScansUsed,
  isPro,
  transactionCount,
  fixedBills,
  onChangeLanguage,
  onChangeCurrency,
  onToggleMute,
  onOpenPaywall,
  onOpenFeedback,
  onOpenLegal,
  onClearAllData,
  onAddBill,
  onLogBill,
  onDeleteBill,
}: SettingsModalProps) {
  const t = TRANSLATIONS[language];
  const legal = LEGAL_LABELS[language];
  const [confirmingClear, setConfirmingClear] = useState(false);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-white/12 bg-[#12141C] p-5 sm:p-6 shadow-2xl sm:rounded-3xl max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="settings-modal-title"
            className="text-lg font-bold text-[#F7F3ED]"
          >
            {t.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={() => {
              setConfirmingClear(false);
              onClose();
            }}
            aria-label={t.close}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-stone-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Language */}
          <div>
            <p className="mb-2 text-xs font-medium text-stone-400">
              {t.languageLabel}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeLanguage("en")}
                className={`min-h-[44px] rounded-xl border text-sm font-medium transition-colors ${
                  language === "en"
                    ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                    : "border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/[0.08]"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage("ur")}
                className={`min-h-[44px] rounded-xl border text-sm font-medium transition-colors ${
                  language === "ur"
                    ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                    : "border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/[0.08]"
                }`}
              >
                اردو (RTL)
              </button>
            </div>
          </div>

          {/* Default Currency */}
          <div>
            <label
              htmlFor="settings-currency"
              className="mb-2 block text-xs font-medium text-stone-400"
            >
              {t.currencyLabel}
            </label>
            <select
              id="settings-currency"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
              className="min-h-[44px] w-full rounded-xl border border-white/12 bg-black/35 px-3.5 text-sm font-medium text-[#F7F3ED] outline-none focus:border-amber-400"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-[#121620]">
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Voice Speak-Back */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#F4F1EC]">
                {t.voiceFeedbackLabel}
              </p>
              <p className="text-xs text-stone-400">
                {voiceMuted ? t.voiceFeedbackOff : t.voiceFeedbackOn}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={!voiceMuted}
              className={`flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                voiceMuted
                  ? "bg-white/[0.07] text-stone-300 hover:bg-white/[0.12]"
                  : "bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
              }`}
            >
              {voiceMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
              <span>{voiceMuted ? t.voiceFeedbackOff : t.voiceFeedbackOn}</span>
            </button>
          </div>

          {/* Fixed Monthly Bills inside Settings */}
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
            <FixedBillsCard
              bills={fixedBills}
              currency={currency}
              language={language}
              compact
              isPro={isPro}
              onRequirePro={(reason) => {
                onClose();
                onOpenPaywall(reason);
              }}
              onAddBill={onAddBill}
              onLogBill={onLogBill}
              onDeleteBill={onDeleteBill}
            />
          </div>

          {/* Feedback / Request Feature & Official Support */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFeedback();
              }}
              data-testid="settings-feedback-btn"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.05] px-4 text-sm font-medium text-[#F4F1EC] transition-colors hover:border-amber-400/35 hover:bg-amber-500/10 hover:text-amber-100"
            >
              <MessageSquareHeart className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>{t.feedbackBtn}</span>
            </button>
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] text-stone-400">
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                dir="ltr"
                data-testid="settings-support-email"
                className="inline-flex items-center gap-1 hover:text-amber-300 transition-colors"
              >
                <Mail className="h-3 w-3 text-amber-300/80" aria-hidden="true" />
                <span>{SUPPORT_EMAIL}</span>
              </a>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <span dir="ltr" className="font-mono tabular-nums">{DISPLAY_PHONE}</span>
              <span aria-hidden="true" className="text-stone-600">·</span>
              <span>{OWNER_NAME}</span>
            </div>
          </div>

          {/* Plan Summary */}
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-stone-400">
                {t.planLabel}
              </p>
              {isPro && <Crown className="h-4 w-4 text-amber-400" />}
            </div>
            <p className="text-sm text-[#F4F1EC]">
              {isPro
                ? t.proPlanDesc
                : t.freePlanDesc(Math.min(aiScansUsed, FREE_LIMIT), FREE_LIMIT)}
            </p>
            {!isPro && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPaywall("limit");
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-600 text-sm font-semibold text-[#160F08] transition-transform active:scale-[0.985]"
              >
                <Crown className="h-4 w-4" />
                <span>{t.manageUpgrade}</span>
              </button>
            )}
          </div>

          {/* Clear Local Data */}
          <div className="border-t border-white/[0.08] pt-4 space-y-2.5">
            <p className="text-xs font-medium text-stone-400">
              {t.clearDataLabel}
            </p>
            {!confirmingClear ? (
              <button
                type="button"
                onClick={() => setConfirmingClear(true)}
                disabled={transactionCount === 0}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 text-sm font-medium text-rose-200 transition-colors hover:bg-rose-500/20 disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" />
                <span>{t.clearDataBtn}</span>
              </button>
            ) : (
              <div className="rounded-xl border border-rose-400/30 bg-rose-500/12 p-3 space-y-2.5">
                <p className="text-xs text-rose-100">{t.clearConfirmText}</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmingClear(false)}
                    className="min-h-[40px] rounded-lg bg-white/[0.08] text-xs font-medium text-stone-200 hover:bg-white/[0.14]"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllData();
                      setConfirmingClear(false);
                    }}
                    className="min-h-[40px] rounded-lg bg-rose-500 text-xs font-semibold text-white hover:bg-rose-400"
                  >
                    {t.confirmClear}
                  </button>
                </div>
              </div>
            )}
            <p className="text-[11px] leading-relaxed text-stone-500">
              {t.aiPoweredNote}
            </p>
          </div>

          {/* Legal & Privacy links */}
          <div className="border-t border-white/[0.08] pt-4 space-y-2">
            <p className="text-xs font-medium text-stone-400">
              {legal.sectionHeading}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {(["privacy", "terms", "refund"] as LegalDocType[]).map((doc) => (
                <button
                  key={doc}
                  type="button"
                  data-testid={`settings-legal-${doc}`}
                  onClick={() => {
                    onClose();
                    onOpenLegal(doc);
                  }}
                  className="text-xs font-medium text-stone-300 underline-offset-4 transition-colors hover:text-amber-300 hover:underline"
                >
                  {legal[doc]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
