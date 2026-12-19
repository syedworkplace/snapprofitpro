import { useState } from "react";
import { Mail, MessageSquareHeart, X } from "lucide-react";
import { DISPLAY_PHONE, SUPPORT_EMAIL, WHATSAPP_NUMBER } from "../config";
import { buildWhatsAppUrl, type Language } from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import { WhatsAppIcon } from "./WhatsAppIcon";

type FeedbackCategory = "feature" | "bug" | "general";

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
}

export function FeedbackModal({ open, onClose, language }: FeedbackModalProps) {
  const t = TRANSLATIONS[language];
  const [category, setCategory] = useState<FeedbackCategory>("feature");
  const [message, setMessage] = useState("");

  if (!open) return null;

  const categoryLabel = t.feedbackTypes[category];
  const cleanedMessage = message.trim();
  const formattedText = cleanedMessage
    ? `SnapProfit [${categoryLabel}]\n\n${cleanedMessage}`
    : `SnapProfit [${categoryLabel}]\n\nHi! I'd like to share a suggestion for SnapProfit.`;

  const waHref = buildWhatsAppUrl(WHATSAPP_NUMBER, formattedText);

  const handleClose = () => {
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-white/12 bg-gradient-to-b from-[#171514] to-[#101218] p-5 sm:p-6 shadow-2xl sm:rounded-3xl max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-400/25 text-amber-300"
            >
              <MessageSquareHeart className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="feedback-modal-title"
                className="text-lg font-bold text-[#F7F3ED]"
              >
                {t.feedbackTitle}
              </h2>
              <p className="text-xs text-stone-400">{t.feedbackSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t.close}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-stone-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div
            role="radiogroup"
            aria-label={t.feedbackTitle}
            className="grid grid-cols-3 gap-1.5"
          >
            {(["feature", "bug", "general"] as FeedbackCategory[]).map((key) => {
              const active = category === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setCategory(key)}
                  className={`min-h-[40px] rounded-xl border px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "border-amber-400/45 bg-amber-500/18 text-amber-200"
                      : "border-white/10 bg-white/[0.04] text-stone-300 hover:bg-white/[0.08]"
                  }`}
                >
                  {t.feedbackTypes[key]}
                </button>
              );
            })}
          </div>

          <div>
            <label htmlFor="feedback-message-input" className="sr-only">
              {t.feedbackPlaceholder}
            </label>
            <textarea
              id="feedback-message-input"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.feedbackPlaceholder}
              className="w-full resize-none rounded-2xl border border-white/12 bg-black/35 p-3.5 text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400"
            />
          </div>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="feedback-whatsapp-send"
            onClick={() => {
              setMessage("");
              onClose();
            }}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 text-sm font-semibold text-[#0B160F] shadow-lg shadow-emerald-950/40 transition-transform hover:brightness-105 active:scale-[0.985]"
          >
            <WhatsAppIcon className="h-4.5 w-4.5" />
            <span>{t.feedbackSendWhatsApp}</span>
          </a>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-white/[0.08] pt-3 text-xs text-stone-400">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              dir="ltr"
              className="inline-flex items-center gap-1.5 text-stone-300 transition-colors hover:text-amber-300"
            >
              <Mail className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>{SUPPORT_EMAIL}</span>
            </a>
            <span aria-hidden="true" className="text-stone-600">·</span>
            <span dir="ltr" className="font-mono text-stone-300 tabular-nums">
              {DISPLAY_PHONE}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
