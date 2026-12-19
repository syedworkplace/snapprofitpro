import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, ReceiptText } from "lucide-react";
import { FREE_LIMIT, STORAGE_KEY } from "./config";
import {
  applyPartyPayment,
  buildConfirmationSpeech,
  calculateSummary,
  canPerformAiScan,
  computeProfitInsight,
  filterByDateRange,
  formatCurrency,
  getLocalMonthKey,
  getTransactionRemaining,
  parseStoredState,
  roundMoney,
  type CurrencyCode,
  type DateRange,
  type FixedBill,
  type Language,
  type PaymentStatus,
  type PersistedState,
  type Transaction,
  type TransactionCategory,
  type TransactionType,
} from "./utils/finance";
import { TRANSLATIONS } from "./utils/i18n";
import { LEGAL_LABELS, type LegalDocType } from "./utils/legal";
import { speakConfirmation } from "./utils/speech";
import { AnalyticsView } from "./components/AnalyticsView";
import { BottomNav, type AppTab } from "./components/BottomNav";
import { DateRangeBar } from "./components/DateRangeBar";
import { FeedbackModal } from "./components/FeedbackModal";
import { Header } from "./components/Header";
import { HistoryView } from "./components/HistoryView";
import { InsightBanner } from "./components/InsightBanner";
import { LegalModal } from "./components/LegalModal";
import { PartiesView } from "./components/PartiesView";
import { PaywallModal, type PaywallReason } from "./components/PaywallModal";
import { ProfitHero } from "./components/ProfitHero";
import { SettingsModal } from "./components/SettingsModal";
import { TransactionList } from "./components/TransactionList";
import {
  TransactionModal,
  type TransactionDraft,
} from "./components/TransactionModal";
import { VoiceScannerCard } from "./components/VoiceScannerCard";

interface ExtractedTransactionPayload {
  type: TransactionType;
  amount: number;
  title: string;
  category: TransactionCategory;
  status?: PaymentStatus;
  partyName?: string;
  partyPhone?: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image file."));
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

function createId(prefix = "tx"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      return parseStoredState(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return parseStoredState(null);
    }
  });

  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [dateRange, setDateRange] = useState<DateRange>("today");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallReason, setPaywallReason] = useState<PaywallReason | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const [isProcessingText, setIsProcessingText] = useState(false);
  const [isScanningReceipt, setIsScanningReceipt] = useState(false);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string | null>(null);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[state.language];
  const legal = LEGAL_LABELS[state.language];

  // Persist to localStorage whenever state updates
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  // Sync RTL direction and document lang
  useEffect(() => {
    document.documentElement.dir = state.language === "ur" ? "rtl" : "ltr";
    document.documentElement.lang = state.language === "ur" ? "ur" : "en";
  }, [state.language]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  const periodTransactions = useMemo(
    () =>
      filterByDateRange(state.transactions, dateRange).sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [state.transactions, dateRange]
  );

  const periodSummary = useMemo(
    () => calculateSummary(periodTransactions),
    [periodTransactions]
  );

  const totalPendingCount = useMemo(
    () =>
      state.transactions.filter((tx) => getTransactionRemaining(tx) > 0).length,
    [state.transactions]
  );

  const profitInsight = useMemo(
    () =>
      computeProfitInsight(
        state.transactions,
        dateRange,
        state.currency,
        state.language
      ),
    [state.transactions, dateRange, state.currency, state.language]
  );

  const openPaywall = useCallback((reason: PaywallReason = "limit") => {
    setPaywallReason(reason);
    setPaywallOpen(true);
  }, []);

  const handleChangeDateRange = useCallback(
    (range: DateRange) => {
      if (!state.isPro && (range === "month" || range === "all")) {
        openPaywall("dateRange");
        return;
      }
      setDateRange(range);
    },
    [state.isPro, openPaywall]
  );

  const checkScanAllowance = useCallback((): boolean => {
    if (!canPerformAiScan(state.aiScansUsed, state.isPro, FREE_LIMIT)) {
      openPaywall("limit");
      return false;
    }
    return true;
  }, [state.aiScansUsed, state.isPro, openPaywall]);

  const appendExtractedTransactions = useCallback(
    (
      items: ExtractedTransactionPayload[],
      source: "voice" | "text" | "receipt"
    ) => {
      const nowIso = new Date().toISOString();
      const newEntries: Transaction[] = items.map((item) => {
        const status: PaymentStatus = item.status === "pending" ? "pending" : "paid";
        const amount = roundMoney(item.amount);
        return {
          id: createId("tx"),
          type: item.type,
          amount,
          title: item.title,
          category: item.category,
          source,
          status,
          paidAmount: status === "paid" ? amount : 0,
          ...(item.partyName ? { partyName: item.partyName } : {}),
          ...(item.partyPhone ? { partyPhone: item.partyPhone } : {}),
          createdAt: nowIso,
        };
      });

      const nextTransactions = [...newEntries, ...state.transactions];
      const nextPeriodSummary = calculateSummary(
        filterByDateRange(nextTransactions, dateRange)
      );

      setState((prev) => ({
        ...prev,
        transactions: [...newEntries, ...prev.transactions],
        aiScansUsed: prev.aiScansUsed + 1,
      }));

      const speechText = buildConfirmationSpeech(
        newEntries,
        nextPeriodSummary.netProfit,
        state.currency,
        state.language
      );
      speakConfirmation(speechText, state.language, state.voiceMuted);

      const totalLabel =
        newEntries.length === 1
          ? `${newEntries[0].title}${
              newEntries[0].status === "pending"
                ? ` (${t.pendingLabel})`
                : ""
            } · ${formatCurrency(
              newEntries[0].type === "income"
                ? newEntries[0].amount
                : -newEntries[0].amount,
              state.currency,
              { showSign: newEntries[0].type === "income" }
            )}`
          : state.language === "ur"
          ? `${newEntries.length} اندراجات محفوظ ہو گئے`
          : `Logged ${newEntries.length} entries`;

      showToast(totalLabel);
    },
    [
      state.transactions,
      state.currency,
      state.language,
      state.voiceMuted,
      dateRange,
      t.pendingLabel,
      showToast,
    ]
  );

  const handleSubmitText = useCallback(
    async (rawText: string, source: "voice" | "text"): Promise<boolean> => {
      const cleaned = rawText.trim();
      if (!cleaned) {
        setScannerError(t.emptyInputError);
        return false;
      }

      if (!checkScanAllowance()) {
        return false;
      }

      setIsProcessingText(true);
      setScannerError(null);
      try {
        const res = await fetch("/.netlify/functions/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "text",
            text: cleaned,
            currency: state.currency,
            language: state.language,
          }),
        });

        const data = (await res.json()) as {
          transactions?: ExtractedTransactionPayload[];
          error?: string;
        };

        if (!res.ok || !Array.isArray(data.transactions) || data.transactions.length === 0) {
          setScannerError(data.error || "Could not extract transactions. Please try again.");
          return false;
        }

        appendExtractedTransactions(data.transactions, source);
        return true;
      } catch {
        setScannerError(
          state.language === "ur"
            ? "نیٹ ورک خرابی۔ براہ کرم دوبارہ کوشش کریں۔"
            : "Connection error while contacting AI. Please try again."
        );
        return false;
      } finally {
        setIsProcessingText(false);
      }
    },
    [
      t.emptyInputError,
      checkScanAllowance,
      state.currency,
      state.language,
      appendExtractedTransactions,
    ]
  );

  const handleSelectReceiptFile = useCallback(
    async (file: File) => {
      if (!checkScanAllowance()) {
        return;
      }

      if (!file.type.startsWith("image/")) {
        setScannerError(
          state.language === "ur"
            ? "براہ کرم درست تصویر (JPEG، PNG، یا WebP) منتخب کریں۔"
            : "Please select a valid image file (JPEG, PNG, or WebP)."
        );
        return;
      }

      if (file.size > 2.8 * 1024 * 1024) {
        setScannerError(
          state.language === "ur"
            ? "تصویر 2.8 MB سے چھوٹی ہونی چاہیے (سیکیور 4 MB سرور حد)۔"
            : "Please choose a receipt photo smaller than 2.8 MB (4 MB secure server limit)."
        );
        return;
      }

      setScannerError(null);
      setIsScanningReceipt(true);
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setReceiptPreviewUrl(dataUrl);

        const res = await fetch("/.netlify/functions/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "receipt",
            imageBase64: dataUrl,
            mimeType: file.type || "image/jpeg",
            currency: state.currency,
            language: state.language,
          }),
        });

        const data = (await res.json()) as {
          transaction?: ExtractedTransactionPayload;
          error?: string;
        };

        if (!res.ok || !data.transaction) {
          setScannerError(data.error || "Could not scan this receipt. Please try again.");
          return;
        }

        appendExtractedTransactions([data.transaction], "receipt");
        window.setTimeout(() => {
          setReceiptPreviewUrl((current) => (current === dataUrl ? null : current));
        }, 1800);
      } catch {
        setScannerError(
          state.language === "ur"
            ? "رسید اپ لوڈ کرنے میں مسئلہ آیا۔ براہ کرم دوبارہ کوشش کریں۔"
            : "Connection error while scanning receipt. Please try again."
        );
      } finally {
        setIsScanningReceipt(false);
      }
    },
    [checkScanAllowance, state.currency, state.language, appendExtractedTransactions]
  );

  const handleSaveManualOrEdit = useCallback(
    (draft: TransactionDraft) => {
      if (draft.id) {
        setState((prev) => ({
          ...prev,
          transactions: prev.transactions.map((tx) =>
            tx.id === draft.id
              ? {
                  ...tx,
                  type: draft.type,
                  amount: draft.amount,
                  title: draft.title,
                  category: draft.category,
                  status: draft.status,
                  paidAmount: draft.paidAmount,
                  partyName: draft.partyName,
                  partyPhone: draft.partyPhone,
                }
              : tx
          ),
        }));
        showToast(
          state.language === "ur" ? "اندراج اپ ڈیٹ ہو گیا" : "Entry updated"
        );
        return;
      }

      const newEntry: Transaction = {
        id: createId("tx"),
        type: draft.type,
        amount: draft.amount,
        title: draft.title,
        category: draft.category,
        source: "manual",
        status: draft.status,
        paidAmount: draft.paidAmount,
        ...(draft.partyName ? { partyName: draft.partyName } : {}),
        ...(draft.partyPhone ? { partyPhone: draft.partyPhone } : {}),
        createdAt: new Date().toISOString(),
      };

      const nextSummary = calculateSummary(
        filterByDateRange([newEntry, ...state.transactions], dateRange)
      );

      setState((prev) => ({
        ...prev,
        transactions: [newEntry, ...prev.transactions],
      }));

      speakConfirmation(
        buildConfirmationSpeech(
          [newEntry],
          nextSummary.netProfit,
          state.currency,
          state.language
        ),
        state.language,
        state.voiceMuted
      );

      showToast(
        `${newEntry.title} · ${formatCurrency(newEntry.amount, state.currency)}`
      );
    },
    [
      state.transactions,
      state.language,
      state.currency,
      state.voiceMuted,
      dateRange,
      showToast,
    ]
  );

  const handleMarkPaid = useCallback(
    (id: string) => {
      const target = state.transactions.find((tx) => tx.id === id);
      if (!target) return;

      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((tx) =>
          tx.id === id
            ? { ...tx, status: "paid", paidAmount: tx.amount }
            : tx
        ),
      }));

      showToast(
        state.language === "ur"
          ? `${target.title} ادا شدہ نشان زد ہو گیا`
          : `Marked "${target.title}" as Paid`
      );
    },
    [state.transactions, state.language, showToast]
  );

  const handleRecordPartyPayment = useCallback(
    (partyKey: string, amount: number, targetType: TransactionType) => {
      setState((prev) => {
        const { updated } = applyPartyPayment(
          prev.transactions,
          partyKey,
          amount,
          targetType
        );
        return { ...prev, transactions: updated };
      });
      showToast(
        state.language === "ur"
          ? `${formatCurrency(amount, state.currency)} کی ادائیگی درج ہو گئی`
          : `Recorded ${formatCurrency(amount, state.currency)} payment`
      );
    },
    [state.currency, state.language, showToast]
  );

  const handleUpdatePartyPhone = useCallback(
    (partyKey: string, phone: string) => {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((tx) =>
          (tx.partyName ?? "").trim().toLowerCase() === partyKey
            ? { ...tx, partyPhone: phone || undefined }
            : tx
        ),
      }));
      showToast(
        state.language === "ur" ? "واٹس ایپ نمبر محفوظ ہو گیا" : "Phone number updated"
      );
    },
    [state.language, showToast]
  );

  const handleAddFixedBill = useCallback(
    (title: string, amount: number, category: TransactionCategory) => {
      const newBill: FixedBill = {
        id: createId("bill"),
        title,
        amount,
        category,
      };
      setState((prev) => ({
        ...prev,
        fixedBills: [...prev.fixedBills, newBill],
      }));
      showToast(
        state.language === "ur"
          ? `${title} محفوظ ہو گیا`
          : `Saved recurring bill: ${title}`
      );
    },
    [state.language, showToast]
  );

  const handleLogFixedBill = useCallback(
    (bill: FixedBill) => {
      const monthKey = getLocalMonthKey(new Date());
      const expenseEntry: Transaction = {
        id: createId("tx"),
        type: "expense",
        amount: bill.amount,
        title: bill.title,
        category: bill.category,
        source: "bill",
        status: "paid",
        paidAmount: bill.amount,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        transactions: [expenseEntry, ...prev.transactions],
        fixedBills: prev.fixedBills.map((b) =>
          b.id === bill.id ? { ...b, lastLoggedMonth: monthKey } : b
        ),
      }));

      showToast(
        state.language === "ur"
          ? `${bill.title} (${formatCurrency(bill.amount, state.currency)}) درج ہو گیا`
          : `Logged ${bill.title} (${formatCurrency(bill.amount, state.currency)})`
      );
    },
    [state.currency, state.language, showToast]
  );

  const handleDeleteFixedBill = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      fixedBills: prev.fixedBills.filter((b) => b.id !== id),
    }));
  }, []);

  const handleDeleteTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));
  }, []);

  const handleToggleLanguage = useCallback(() => {
    setState((prev) => ({
      ...prev,
      language: prev.language === "en" ? "ur" : "en",
    }));
  }, []);

  const handleChangeCurrency = useCallback((currency: CurrencyCode) => {
    setState((prev) => ({ ...prev, currency }));
  }, []);

  const handleToggleMute = useCallback(() => {
    setState((prev) => {
      const nextMuted = !prev.voiceMuted;
      if (nextMuted && typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      return { ...prev, voiceMuted: nextMuted };
    });
  }, []);

  const handleClearAllData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      transactions: [],
    }));
    showToast(
      state.language === "ur"
        ? "تمام مقامی اندراجات حذف کر دیے گئے"
        : "All entries cleared"
    );
  }, [state.language, showToast]);

  const handleActivatePro = useCallback(() => {
    setState((prev) => ({ ...prev, isPro: true }));
    showToast(
      state.language === "ur"
        ? "SnapProfit Pro فعال ہو گیا!"
        : "SnapProfit Pro activated!"
    );
  }, [state.language, showToast]);

  const openAddModal = useCallback(() => {
    setEditingTx(null);
    setTxModalOpen(true);
  }, []);

  const openEditModal = useCallback((tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  }, []);

  return (
    <div className="min-h-dvh flex flex-col">
      <Header
        language={state.language}
        voiceMuted={state.voiceMuted}
        onToggleMute={handleToggleMute}
        onToggleLanguage={handleToggleLanguage}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Main scrolling container with pt-20 below fixed header and pb-28 above fixed bottom nav */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-20 pb-28 sm:px-6 sm:pt-20">
        {/* Feedback toast */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-xs sm:text-sm font-medium text-emerald-100 backdrop-blur-md"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
            <span className="truncate">{toast}</span>
          </div>
        )}

        {activeTab === "home" && (
          <div className="space-y-4">
            {/* Dynamic Date Range Filter */}
            <DateRangeBar
              value={dateRange}
              onChange={handleChangeDateRange}
              language={state.language}
              isPro={state.isPro}
              onRequirePro={openPaywall}
            />

            {/* Smart Profit Insight Banner */}
            <InsightBanner insight={profitInsight} language={state.language} />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
              {/* Primary Column: Profit Hero + Voice & Receipt Scanner */}
              <div className="space-y-5 lg:col-span-7">
                <ProfitHero
                  summary={periodSummary}
                  dateRange={dateRange}
                  currency={state.currency}
                  language={state.language}
                  aiScansUsed={state.aiScansUsed}
                  isPro={state.isPro}
                  onChangeCurrency={handleChangeCurrency}
                  onOpenPaywall={openPaywall}
                  onOpenParties={() => setActiveTab("parties")}
                />

                <VoiceScannerCard
                  language={state.language}
                  isProcessingText={isProcessingText}
                  isScanningReceipt={isScanningReceipt}
                  receiptPreviewUrl={receiptPreviewUrl}
                  errorMessage={scannerError}
                  onClearError={() => setScannerError(null)}
                  onSubmitText={handleSubmitText}
                  onSelectReceiptFile={(file) => void handleSelectReceiptFile(file)}
                  onDismissReceiptPreview={() => setReceiptPreviewUrl(null)}
                  onCheckPaywallBeforeMic={checkScanAllowance}
                  onOpenManualEntry={openAddModal}
                />
              </div>

              {/* Secondary Column: Period Entries */}
              <section
                aria-label={t.periodEntries[dateRange]}
                className="glass-surface flex flex-col rounded-3xl p-4 sm:p-5 lg:col-span-5"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.07]">
                  <h2 className="text-base font-semibold text-[#F7F3ED]">
                    {t.periodEntries[dateRange]}
                  </h2>
                  <span className="font-mono text-xs text-stone-400 tabular-nums">
                    {periodTransactions.length}
                  </span>
                </div>

                {periodTransactions.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                    <div
                      aria-hidden="true"
                      className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-stone-400"
                    >
                      <ReceiptText className="h-5 w-5" />
                    </div>
                    <p className="mt-3.5 text-sm font-medium text-[#F4F1EC]">
                      {t.noTodayTitle}
                    </p>
                    <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-stone-400">
                      {t.noTodayBody}
                    </p>
                  </div>
                ) : (
                  <div className="mt-1">
                    <TransactionList
                      transactions={periodTransactions}
                      currency={state.currency}
                      language={state.language}
                      showDate={dateRange !== "today"}
                      isPro={state.isPro}
                      onRequirePro={openPaywall}
                      onMarkPaid={handleMarkPaid}
                      onEdit={openEditModal}
                      onDelete={handleDeleteTransaction}
                    />
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {activeTab === "parties" && (
          <PartiesView
            transactions={state.transactions}
            currency={state.currency}
            language={state.language}
            isPro={state.isPro}
            onRequirePro={openPaywall}
            onRecordPayment={handleRecordPartyPayment}
            onUpdatePartyPhone={handleUpdatePartyPhone}
            onMarkPaid={handleMarkPaid}
            onEdit={openEditModal}
            onDelete={handleDeleteTransaction}
            onAddManual={openAddModal}
          />
        )}

        {activeTab === "analytics" && (
          <AnalyticsView
            transactions={state.transactions}
            fixedBills={state.fixedBills}
            dateRange={dateRange}
            onChangeDateRange={handleChangeDateRange}
            currency={state.currency}
            language={state.language}
            isPro={state.isPro}
            onRequirePro={openPaywall}
            onAddBill={handleAddFixedBill}
            onLogBill={handleLogFixedBill}
            onDeleteBill={handleDeleteFixedBill}
          />
        )}

        {activeTab === "history" && (
          <HistoryView
            transactions={state.transactions}
            currency={state.currency}
            language={state.language}
            isPro={state.isPro}
            onRequirePro={openPaywall}
            onMarkPaid={handleMarkPaid}
            onEdit={openEditModal}
            onDelete={handleDeleteTransaction}
          />
        )}

        {/* Subtle Legal & Support Footer (sits above pb-28 nav clearance) */}
        <footer className="mt-8 border-t border-white/[0.07] pt-4 text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] sm:text-xs text-stone-400">
            <button
              type="button"
              data-testid="footer-legal-privacy"
              onClick={() => setLegalDoc("privacy")}
              className="transition-colors hover:text-amber-300 underline-offset-4 hover:underline"
            >
              {legal.privacy}
            </button>
            <span aria-hidden="true" className="text-stone-600">·</span>
            <button
              type="button"
              data-testid="footer-legal-terms"
              onClick={() => setLegalDoc("terms")}
              className="transition-colors hover:text-amber-300 underline-offset-4 hover:underline"
            >
              {legal.terms}
            </button>
            <span aria-hidden="true" className="text-stone-600">·</span>
            <button
              type="button"
              data-testid="footer-legal-refund"
              onClick={() => setLegalDoc("refund")}
              className="transition-colors hover:text-amber-300 underline-offset-4 hover:underline"
            >
              {legal.refund}
            </button>
          </div>
          <p className="mt-2 text-[10px] text-stone-500">
            {legal.footerCopyright}
          </p>
        </footer>
      </main>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        language={state.language}
        pendingCount={totalPendingCount}
      />

      <TransactionModal
        open={txModalOpen}
        editingTx={editingTx}
        language={state.language}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveManualOrEdit}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        language={state.language}
        currency={state.currency}
        voiceMuted={state.voiceMuted}
        aiScansUsed={state.aiScansUsed}
        isPro={state.isPro}
        transactionCount={state.transactions.length}
        fixedBills={state.fixedBills}
        onChangeLanguage={(lang: Language) =>
          setState((prev) => ({ ...prev, language: lang }))
        }
        onChangeCurrency={handleChangeCurrency}
        onToggleMute={handleToggleMute}
        onOpenPaywall={openPaywall}
        onOpenFeedback={() => setFeedbackOpen(true)}
        onOpenLegal={(doc) => setLegalDoc(doc)}
        onClearAllData={handleClearAllData}
        onAddBill={handleAddFixedBill}
        onLogBill={handleLogFixedBill}
        onDeleteBill={handleDeleteFixedBill}
      />

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        language={state.language}
      />

      <LegalModal
        docType={legalDoc}
        language={state.language}
        onChangeDoc={setLegalDoc}
        onClose={() => setLegalDoc(null)}
      />

      <PaywallModal
        open={paywallOpen}
        reason={paywallReason}
        onClose={() => {
          setPaywallOpen(false);
          setPaywallReason(null);
        }}
        language={state.language}
        onActivatePro={handleActivatePro}
      />
    </div>
  );
}
