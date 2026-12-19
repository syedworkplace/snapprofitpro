import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, Loader2, Mic, MicOff, Plus, X } from "lucide-react";
import type { Language } from "../utils/finance";
import { TRANSLATIONS } from "../utils/i18n";
import {
  getSpeechRecognitionCtor,
  type SpeechRecognitionInstance,
} from "../utils/speech";

interface VoiceScannerCardProps {
  language: Language;
  isProcessingText: boolean;
  isScanningReceipt: boolean;
  receiptPreviewUrl: string | null;
  errorMessage: string | null;
  onClearError: () => void;
  onSubmitText: (text: string, source: "voice" | "text") => Promise<boolean>;
  onSelectReceiptFile: (file: File) => void;
  onDismissReceiptPreview: () => void;
  onCheckPaywallBeforeMic: () => boolean;
  onOpenManualEntry: () => void;
}

const SOUNDWAVE_DELAYS = ["0ms", "140ms", "280ms", "90ms", "210ms", "340ms", "120ms"];

export function VoiceScannerCard({
  language,
  isProcessingText,
  isScanningReceipt,
  receiptPreviewUrl,
  errorMessage,
  onClearError,
  onSubmitText,
  onSelectReceiptFile,
  onDismissReceiptPreview,
  onCheckPaywallBeforeMic,
  onOpenManualEntry,
}: VoiceScannerCardProps) {
  const t = TRANSLATIONS[language];
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [lastInputWasVoice, setLastInputWasVoice] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const transcriptRef = useRef("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const baseTextRef = useRef("");

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  // Clean up speech recognition on unmount or language change
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const stopListeningAndParse = async (shouldAutoSubmit: boolean) => {
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    setIsListening(false);
    if (rec) {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    }
    if (shouldAutoSubmit) {
      const cleaned = transcriptRef.current.trim();
      if (cleaned) {
        const ok = await onSubmitText(cleaned, "voice");
        if (ok) {
          setTranscript("");
          setLastInputWasVoice(false);
        }
      }
    }
  };

  const handleToggleMic = () => {
    onClearError();
    setMicNotice(null);

    if (isListening) {
      void stopListeningAndParse(true);
      return;
    }

    if (!onCheckPaywallBeforeMic()) {
      return;
    }

    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      setMicNotice(t.micUnavailable);
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = language === "ur" ? "ur-PK" : "en-US";
      recognition.continuous = true;
      recognition.interimResults = true;
      baseTextRef.current = transcript.trim() ? `${transcript.trim()} ` : "";
      let finalSegment = "";

      recognition.onresult = (event) => {
        let interimSegment = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const chunk = event.results[i][0]?.transcript ?? "";
          if (event.results[i].isFinal) {
            finalSegment += `${chunk} `;
          } else {
            interimSegment += chunk;
          }
        }
        const combined = `${baseTextRef.current}${finalSegment}${interimSegment}`.trimStart();
        setTranscript(combined);
        setLastInputWasVoice(true);
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setMicNotice(t.micDenied);
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setMicNotice(t.micUnavailable);
        }
        recognitionRef.current = null;
        setIsListening(false);
      };

      recognition.onend = () => {
        const wasActive = recognitionRef.current === recognition;
        recognitionRef.current = null;
        setIsListening(false);
        if (wasActive && finalSegment.trim()) {
          const textToSend = `${baseTextRef.current}${finalSegment}`.trim();
          if (textToSend) {
            void onSubmitText(textToSend, "voice").then((ok) => {
              if (ok) {
                setTranscript("");
                setLastInputWasVoice(false);
              }
            });
          }
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setMicNotice(t.micDenied);
      setIsListening(false);
    }
  };

  const handleManualSubmit = async () => {
    onClearError();
    setMicNotice(null);
    if (isListening) {
      await stopListeningAndParse(true);
      return;
    }
    const ok = await onSubmitText(transcript, lastInputWasVoice ? "voice" : "text");
    if (ok) {
      setTranscript("");
      setLastInputWasVoice(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so selecting the same photo again triggers onChange
    e.target.value = "";
    if (!file) return;
    onClearError();
    onSelectReceiptFile(file);
  };

  const isBusy = isProcessingText || isScanningReceipt;

  return (
    <section className="glass-surface rounded-3xl p-4 sm:p-5 space-y-4">
      {/* Tap & Speak Voice Button */}
      <button
        type="button"
        onClick={handleToggleMic}
        disabled={isBusy}
        aria-pressed={isListening}
        className={`group relative flex min-h-[68px] w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border px-5 py-3.5 text-start transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:opacity-60 ${
          isListening
            ? "border-emerald-400/60 bg-gradient-to-r from-emerald-600/35 via-teal-600/25 to-emerald-700/30 shadow-lg shadow-emerald-950/60"
            : "border-white/12 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-white/[0.04] hover:border-emerald-400/40 hover:from-emerald-500/22"
        }`}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-colors ${
              isListening
                ? "bg-emerald-400 text-[#071510]"
                : "bg-emerald-500/20 text-emerald-300 group-hover:bg-emerald-500/30"
            }`}
          >
            {isListening && (
              <span
                aria-hidden="true"
                className="animate-scan-pulse absolute inset-0 rounded-2xl border border-emerald-300/70"
              />
            )}
            {isProcessingText ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : isListening ? (
              <MicOff className="h-5 w-5" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0">
            <p className="text-sm sm:text-base font-semibold text-[#F7F3ED] truncate">
              {isProcessingText
                ? t.processingAi
                : isListening
                ? t.listeningNow
                : t.tapAndSpeak}
            </p>
            <p className="mt-0.5 text-xs text-stone-300/85 truncate">
              {t.voiceHint}
            </p>
          </div>
        </div>

        {/* Soundwave bars (animate strictly while actively listening) */}
        <div
          aria-hidden="true"
          className="flex h-7 items-center gap-1 shrink-0"
        >
          {SOUNDWAVE_DELAYS.map((delay, idx) => (
            <span
              key={delay}
              style={{
                animationDelay: isListening ? delay : undefined,
                height: idx % 2 === 0 ? "18px" : "26px",
              }}
              className={`block w-1 rounded-full transition-colors ${
                isListening
                  ? "animate-voice-bar bg-emerald-300"
                  : "bg-emerald-300/30 scale-y-[0.38]"
              }`}
            />
          ))}
        </div>
      </button>

      {/* Live Editable Transcript Text Box + Instant Add Entry button */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="voice-transcript-input"
            className="text-xs font-medium text-stone-300"
          >
            {t.liveTranscriptLabel}
          </label>
          <button
            type="button"
            onClick={onOpenManualEntry}
            className="text-xs font-semibold text-amber-300 hover:text-amber-200 hover:underline whitespace-nowrap"
          >
            + {t.manualEntry}
          </button>
        </div>
        <div className="flex items-stretch gap-2">
          <textarea
            id="voice-transcript-input"
            rows={2}
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              setLastInputWasVoice(false);
              if (errorMessage) onClearError();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleManualSubmit();
              }
            }}
            placeholder={t.transcriptPlaceholder}
            disabled={isBusy}
            className="min-h-[60px] flex-1 resize-none rounded-2xl border border-white/12 bg-black/30 px-3.5 py-2.5 text-sm leading-snug text-[#F7F3ED] placeholder:text-stone-500 outline-none transition-colors focus:border-amber-400/70 focus:bg-black/40 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => void handleManualSubmit()}
            disabled={isBusy}
            className="flex min-h-[60px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/20 px-4 text-xs sm:text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:opacity-50 whitespace-nowrap"
          >
            {isProcessingText ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>{t.addEntry}</span>
          </button>
        </div>
      </div>

      {/* Inline Mic Notice / Error Messages */}
      {(micNotice || errorMessage) && (
        <div
          role="alert"
          className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200"
        >
          {errorMessage || micNotice}
        </div>
      )}

      {/* Hidden file input for receipt photo (camera or gallery) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        aria-label={t.scanReceipt}
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Crisp Receipt Preview with Animated Laser Scan Line */}
      {receiptPreviewUrl && (
        <div className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-black/50">
          <img
            src={receiptPreviewUrl}
            alt={t.receiptPreviewLabel}
            referrerPolicy="no-referrer"
            className="max-h-64 w-full object-contain bg-[#0B0D12]"
          />

          {isScanningReceipt && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-amber-500/10 via-transparent to-amber-500/15"
              />
              <div
                aria-hidden="true"
                className="animate-laser-sweep pointer-events-none absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_24px_rgba(251,191,36,0.95)]"
              />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 rounded-xl bg-black/75 px-3 py-2 text-xs font-medium text-amber-300 backdrop-blur-md">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>{t.scanningReceipt}</span>
              </div>
            </>
          )}

          {!isScanningReceipt && (
            <button
              type="button"
              onClick={onDismissReceiptPreview}
              aria-label={t.cancelScan}
              className="absolute top-2 right-2 flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full bg-black/70 text-stone-200 backdrop-blur-md transition-colors hover:bg-black/90"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Primary Brushed-Gold Receipt Photo Scanner Button */}
      <div>
        <button
          type="button"
          onClick={() => {
            onClearError();
            fileInputRef.current?.click();
          }}
          disabled={isBusy}
          className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-600 px-5 py-3.5 text-sm sm:text-base font-semibold text-[#160F08] shadow-lg shadow-amber-900/35 transition-transform duration-150 hover:brightness-105 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:opacity-60 whitespace-nowrap"
        >
          {isScanningReceipt ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Camera className="h-5 w-5" />
          )}
          <span>{isScanningReceipt ? t.scanningReceipt : t.scanReceipt}</span>
        </button>
        <p className="mt-2 text-center text-[11px] text-stone-400">
          {t.scanHint}
        </p>
      </div>
    </section>
  );
}
