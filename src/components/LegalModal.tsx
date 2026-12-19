import { FileText, Mail, RefreshCw, ShieldCheck, X } from "lucide-react";
import {
  DISPLAY_PHONE,
  OWNER_NAME,
  SUPPORT_EMAIL,
  WHATSAPP_NUMBER,
} from "../config";
import { buildWhatsAppUrl, type Language } from "../utils/finance";
import { LEGAL_DOCS, LEGAL_LABELS, type LegalDocType } from "../utils/legal";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface LegalModalProps {
  docType: LegalDocType | null;
  language: Language;
  onChangeDoc: (doc: LegalDocType) => void;
  onClose: () => void;
}

const DOC_TABS: LegalDocType[] = ["privacy", "terms", "refund"];

export function LegalModal({
  docType,
  language,
  onChangeDoc,
  onClose,
}: LegalModalProps) {
  if (!docType) return null;

  const labels = LEGAL_LABELS[language];
  const content = LEGAL_DOCS[language][docType];
  const Icon =
    docType === "privacy"
      ? ShieldCheck
      : docType === "terms"
      ? FileText
      : RefreshCw;

  const waSupportHref = buildWhatsAppUrl(
    WHATSAPP_NUMBER,
    "Salam Syed Safwan! I need support with SnapProfit."
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-lg flex-col rounded-t-3xl border border-white/12 bg-gradient-to-b from-[#171514] to-[#0F1117] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] p-5 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/15 text-amber-300"
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="legal-modal-title"
                className="truncate text-lg font-bold text-[#F7F3ED]"
              >
                {content.title}
              </h2>
              <p className="text-[11px] text-stone-400">
                {content.updatedAt} · {OWNER_NAME}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-stone-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Switcher tabs */}
        <div
          role="tablist"
          aria-label={labels.sectionHeading}
          className="grid grid-cols-3 gap-1 border-b border-white/[0.07] bg-black/20 px-4 py-2"
        >
          {DOC_TABS.map((key) => {
            const active = key === docType;
            const tabLabel =
              key === "privacy"
                ? labels.tabPrivacy
                : key === "terms"
                ? labels.tabTerms
                : labels.tabRefund;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeDoc(key)}
                className={`min-h-[36px] rounded-xl px-2 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "border border-amber-400/35 bg-amber-500/16 text-amber-200"
                    : "border border-transparent text-stone-400 hover:bg-white/[0.05] hover:text-stone-200"
                }`}
              >
                {tabLabel}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <p className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5 text-xs sm:text-sm leading-relaxed text-stone-200">
            {content.summary}
          </p>

          <div className="space-y-4">
            {content.sections.map((section) => (
              <section key={section.heading} className="space-y-1">
                <h3 className="text-sm font-semibold text-amber-200/95">
                  {section.heading}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-stone-300">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          {/* Direct Support Contact Strip */}
          <div className="mt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 border-t border-white/[0.08] pt-4">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              data-testid="legal-support-email"
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3 text-xs font-medium text-[#F4F1EC] transition-colors hover:border-amber-400/35 hover:bg-amber-500/10 whitespace-nowrap"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
              <span dir="ltr">{SUPPORT_EMAIL}</span>
            </a>
            <a
              href={waSupportHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="legal-support-whatsapp"
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#25D366]/35 bg-[#25D366]/14 px-3 text-xs font-semibold text-[#6EF2A0] transition-colors hover:bg-[#25D366]/24 whitespace-nowrap"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
              <span dir="ltr">{DISPLAY_PHONE}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
