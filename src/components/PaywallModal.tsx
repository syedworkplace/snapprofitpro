import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  KeyRound,
  Loader2,
  Smartphone,
  X,
} from "lucide-react";
import {
  ACCOUNT_TITLE,
  CHECKOUT_URL,
  EASYPAISA_NUMBER,
  JAZZCASH_NUMBER,
  PAYMENT_WHATSAPP_NUMBER,
  isSafeExternalUrl,
} from "../config";
import { buildWhatsAppUrl, type Language } from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";

export type PaywallReason =
  | "limit"
  | "whatsapp"
  | "csv"
  | "dateRange"
  | "fixedBills";

type PaymentTab = "global" | "local";

const LOCAL_PAYMENT_PROOF_MESSAGE =
  "Salam! I have paid PKR 1,000 for SnapProfit Pro. Here is my payment screenshot. Please send my License Key.";

interface PaywallModalProps {
  open: boolean;
  reason?: PaywallReason | null;
  onClose: () => void;
  language: Language;
  onActivatePro: () => void;
}

export function PaywallModal({
  open,
  reason = null,
  onClose,
  language,
  onActivatePro,
}: PaywallModalProps) {
  const t = TRANSLATIONS[language];
  const [paymentTab, setPaymentTab] = useState<PaymentTab>("global");
  const [copiedKey, setCopiedKey] = useState<"easypaisa" | "jazzcash" | null>(
    null
  );
  const [licenseKey, setLicenseKey] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!open) return null;

  const safeCheckoutHref = isSafeExternalUrl(CHECKOUT_URL) ? CHECKOUT_URL : "#";
  const waProofHref = buildWhatsAppUrl(
    PAYMENT_WHATSAPP_NUMBER || undefined,
    LOCAL_PAYMENT_PROOF_MESSAGE
  );

  const reasonSubtitle =
    reason === "limit"
      ? t.paywallReasonLimit
      : reason === "whatsapp"
      ? t.paywallReasonWhatsapp
      : reason === "csv"
      ? t.paywallReasonCsv
      : reason === "dateRange"
      ? t.paywallReasonDateRange
      : reason === "fixedBills"
      ? t.paywallReasonFixedBills
      : t.paywallSubtitle;

  const handleCopy = async (
    provider: "easypaisa" | "jazzcash",
    number: string
  ) => {
    const cleanValue = number.trim();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(cleanValue);
      } else {
        const temp = document.createElement("textarea");
        temp.value = cleanValue;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
    } catch {
      // Fall back to visual confirmation even if clipboard permission is restricted
    }
    setCopiedKey(provider);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      copyTimerRef.current = null;
    }, 2200);
  };

  const handleActivate = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = licenseKey.trim();
    if (!cleaned) {
      setFeedback(t.licensePlaceholder);
      return;
    }

    setIsChecking(true);
    setFeedback(null);
    try {
      const res = await fetch("/.netlify/functions/verify-license", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenseKey: cleaned }),
      });
      const data = (await res.json()) as { valid?: boolean; error?: string };
      if (!res.ok || !data.valid) {
        setFeedback(data.error || "License key could not be verified.");
        return;
      }
      onActivatePro();
      setLicenseKey("");
      onClose();
    } catch {
      setFeedback(
        "Network error while verifying license key. Please try again."
      );
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl border border-amber-400/25 bg-gradient-to-b from-[#1A1512] to-[#101218] p-5 sm:p-6 shadow-2xl sm:rounded-3xl max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo
              size={46}
              title={t.paywallTitle}
              className="drop-shadow-[0_4px_14px_rgba(245,158,11,0.28)]"
            />
            <div className="min-w-0">
              <h2
                id="paywall-modal-title"
                className="text-base sm:text-lg font-bold leading-tight text-[#F7F3ED]"
              >
                {t.paywallTitle}
              </h2>
              <p className="font-mono text-xs sm:text-sm font-semibold text-amber-300 tabular-nums">
                {t.paywallPrice}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-stone-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p
          data-testid="paywall-reason-text"
          className="mt-3.5 text-xs sm:text-sm leading-relaxed text-stone-300"
        >
          {reasonSubtitle}
        </p>

        <ul className="mt-3.5 space-y-2">
          {t.paywallBenefits.map((benefit) => (
            <li
              key={benefit}
              className="flex items-center gap-2.5 text-xs sm:text-sm text-[#F4F1EC]"
            >
              <span
                aria-hidden="true"
                className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300"
              >
                <Check className="h-3 w-3" />
              </span>
              <span>{benefit}</span>
            </li>
          ))}
        </ul>

        {/* 2 Payment Tabs */}
        <div
          role="tablist"
          aria-label="Payment method"
          className="mt-5 grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-black/35 p-1"
        >
          <button
            type="button"
            role="tab"
            data-testid="paywall-tab-global"
            aria-selected={paymentTab === "global"}
            onClick={() => setPaymentTab("global")}
            className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 transition-all ${
              paymentTab === "global"
                ? "border border-amber-400/40 bg-gradient-to-r from-amber-400/20 to-orange-500/20 text-amber-200 shadow-sm"
                : "border border-transparent text-stone-400 hover:bg-white/[0.04] hover:text-stone-200"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap">
              <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{language === "ur" ? "گلوبل کارڈ / Apple Pay" : "Global Card / Apple Pay"}</span>
            </span>
            <span className="font-mono text-[10px] opacity-85 tabular-nums whitespace-nowrap">
              {language === "ur" ? "$4.99/ماہ" : "$4.99/mo"}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            data-testid="paywall-tab-local"
            aria-selected={paymentTab === "local"}
            onClick={() => setPaymentTab("local")}
            className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 transition-all ${
              paymentTab === "local"
                ? "border border-emerald-400/40 bg-emerald-500/18 text-emerald-200 shadow-sm"
                : "border border-transparent text-stone-400 hover:bg-white/[0.04] hover:text-stone-200"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap">
              <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{language === "ur" ? "پاکستان لوکل" : "Pakistan Local"}</span>
            </span>
            <span className="font-mono text-[10px] opacity-85 tabular-nums whitespace-nowrap">
              {language === "ur" ? "1,000 روپے/ماہ" : "PKR 1,000/mo"}
            </span>
          </button>
        </div>

        {/* Tab Content */}
        {paymentTab === "global" ? (
          <div className="mt-4 space-y-2.5" data-testid="paywall-panel-global">
            <a
              href={safeCheckoutHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="pay-with-card-btn"
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-600 px-5 text-sm sm:text-base font-semibold text-[#160F08] shadow-lg shadow-amber-900/35 transition-transform hover:brightness-105 active:scale-[0.985]"
            >
              <CreditCard className="h-4.5 w-4.5" aria-hidden="true" />
              <span>{t.payWithCardBtn}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <p className="text-center text-[11px] leading-relaxed text-stone-400">
              {t.payCardNote}
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3" data-testid="paywall-panel-local">
            <p className="text-xs leading-relaxed text-stone-300">
              {t.payLocalIntro}
            </p>

            {/* Easypaisa card */}
            <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.07] px-3.5 py-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                  Easypaisa
                </p>
                <p
                  dir="ltr"
                  className="font-mono text-sm sm:text-base font-bold text-[#F7F3ED] tabular-nums"
                >
                  {EASYPAISA_NUMBER}
                </p>
                <p className="truncate text-[11px] text-stone-400">
                  {t.accountTitleLabel}: {ACCOUNT_TITLE}
                </p>
              </div>
              <button
                type="button"
                data-testid="copy-easypaisa-btn"
                onClick={() => void handleCopy("easypaisa", EASYPAISA_NUMBER)}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  copiedKey === "easypaisa"
                    ? "border-emerald-400/50 bg-emerald-500/25 text-emerald-200"
                    : "border-white/15 bg-white/[0.07] text-[#F4F1EC] hover:bg-white/[0.14]"
                }`}
              >
                {copiedKey === "easypaisa" ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.copiedLabel}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.copyNumber}</span>
                  </>
                )}
              </button>
            </div>

            {/* JazzCash card */}
            <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] px-3.5 py-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                  JazzCash
                </p>
                <p
                  dir="ltr"
                  className="font-mono text-sm sm:text-base font-bold text-[#F7F3ED] tabular-nums"
                >
                  {JAZZCASH_NUMBER}
                </p>
                <p className="truncate text-[11px] text-stone-400">
                  {t.accountTitleLabel}: {ACCOUNT_TITLE}
                </p>
              </div>
              <button
                type="button"
                data-testid="copy-jazzcash-btn"
                onClick={() => void handleCopy("jazzcash", JAZZCASH_NUMBER)}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  copiedKey === "jazzcash"
                    ? "border-emerald-400/50 bg-emerald-500/25 text-emerald-200"
                    : "border-white/15 bg-white/[0.07] text-[#F4F1EC] hover:bg-white/[0.14]"
                }`}
              >
                {copiedKey === "jazzcash" ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.copiedLabel}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.copyNumber}</span>
                  </>
                )}
              </button>
            </div>

            {/* 1-Tap WhatsApp Proof Button */}
            <a
              href={waProofHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="whatsapp-proof-btn"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 text-xs sm:text-sm font-semibold text-[#0B160F] shadow-lg shadow-emerald-950/40 transition-transform hover:brightness-105 active:scale-[0.985]"
            >
              <WhatsAppIcon className="h-4.5 w-4.5" />
              <span>{t.sendScreenshotWhatsapp}</span>
            </a>
          </div>
        )}

        {/* License Key Activation (Visible below both tabs) */}
        <form
          onSubmit={(e) => void handleActivate(e)}
          className="mt-5 border-t border-white/[0.09] pt-4 space-y-2.5"
        >
          <label
            htmlFor="pro-license-input"
            className="flex items-center gap-1.5 text-xs font-medium text-stone-300"
          >
            <KeyRound
              className="h-3.5 w-3.5 text-amber-400"
              aria-hidden="true"
            />
            <span>{t.haveLicenseKey}</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              id="pro-license-input"
              type="text"
              value={licenseKey}
              onChange={(e) => {
                setLicenseKey(e.target.value);
                if (feedback) setFeedback(null);
              }}
              placeholder={t.licensePlaceholder}
              autoComplete="off"
              className="min-h-[44px] flex-1 rounded-xl border border-white/12 bg-black/35 px-3 text-sm text-[#F7F3ED] placeholder:text-stone-500 outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={isChecking}
              className="flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.08] px-4 text-xs sm:text-sm font-semibold text-[#F7F3ED] transition-colors hover:bg-white/[0.15] disabled:opacity-50 whitespace-nowrap"
            >
              {isChecking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t.activateKey
              )}
            </button>
          </div>
          {feedback && (
            <p role="alert" className="text-xs text-amber-200">
              {feedback}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
