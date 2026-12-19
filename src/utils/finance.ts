export type CurrencyCode = "PKR" | "USD" | "AED" | "EUR";
export type Language = "en" | "ur";
export type TransactionType = "income" | "expense";
export type PaymentStatus = "paid" | "pending";
export type EntrySource = "voice" | "text" | "receipt" | "manual" | "bill";
export type DateRange = "today" | "week" | "month" | "all";

export const CATEGORIES = [
  "Sales",
  "Supplies",
  "Food",
  "Transport",
  "Bills",
  "Other",
] as const;

export type TransactionCategory = (typeof CATEGORIES)[number];

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  title: string;
  category: TransactionCategory;
  source: EntrySource;
  status: PaymentStatus;
  paidAmount: number;
  partyName?: string;
  partyPhone?: string;
  createdAt: string; // ISO 8601 timestamp
}

export interface FixedBill {
  id: string;
  title: string;
  amount: number;
  category: TransactionCategory;
  lastLoggedMonth?: string; // YYYY-MM local
}

export interface PartySummary {
  key: string; // lowercased trimmed name
  name: string;
  phone: string;
  totalBusiness: number; // total income + expense value
  totalReceivableAmount: number; // total income billed
  totalPayableAmount: number; // total expense billed
  totalPaid: number; // sum of paidAmount across all tx
  receivableDue: number; // unpaid income from customer
  payableDue: number; // unpaid expense to supplier
  remainingDue: number; // positive = customer owes us, negative = we owe supplier
  pendingCount: number;
  transactions: Transaction[];
  lastActivityAt: string;
}

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  shortLabel: string;
}

export const CURRENCIES: CurrencyMeta[] = [
  { code: "PKR", symbol: "₨", label: "PKR ₨", shortLabel: "PKR ₨" },
  { code: "USD", symbol: "$", label: "USD $", shortLabel: "USD $" },
  { code: "AED", symbol: "AED", label: "AED", shortLabel: "AED" },
  { code: "EUR", symbol: "€", label: "EUR €", shortLabel: "EUR €" },
];

export interface PersistedState {
  transactions: Transaction[];
  fixedBills: FixedBill[];
  aiScansUsed: number;
  isPro: boolean;
  currency: CurrencyCode;
  language: Language;
  voiceMuted: boolean;
}

export interface FinancialSummary {
  income: number;
  expenses: number;
  netProfit: number;
  pendingCredit: number; // Udhar to collect (unpaid income)
  pendingPayables: number; // Unpaid expenses
  pendingCount: number; // Count of pending income entries
  count: number;
}

export interface DailySeriesPoint {
  dateKey: string; // YYYY-MM-DD local
  label: string;
  income: number;
  expenses: number;
  netProfit: number;
}

export interface CategoryBreakdownItem {
  category: TransactionCategory;
  total: number;
  percentage: number;
  count: number;
}

export interface ProfitInsight {
  tone: "positive" | "warning" | "neutral";
  message: string;
}

export function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

export function getCurrencyMeta(code: CurrencyCode): CurrencyMeta {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function getLocalDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getLocalMonthKey(isoOrDate: string | Date = new Date()): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function getTransactionRemaining(tx: Transaction): number {
  if (tx.status === "paid") return 0;
  const paid = Number.isFinite(tx.paidAmount) ? Math.max(0, tx.paidAmount) : 0;
  return roundMoney(Math.max(0, tx.amount - paid));
}

export function getTransactionPaid(tx: Transaction): number {
  if (tx.status === "paid") return tx.amount;
  const paid = Number.isFinite(tx.paidAmount) ? Math.max(0, tx.paidAmount) : 0;
  return roundMoney(Math.min(tx.amount, paid));
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  options?: { showSign?: boolean; compact?: boolean }
): string {
  const meta = getCurrencyMeta(currency);
  const abs = Math.abs(Number.isFinite(amount) ? amount : 0);
  const isWhole = Math.abs(abs - Math.round(abs)) < 0.005;

  let formattedNumber: string;
  if (options?.compact && abs >= 1000) {
    if (abs >= 1_000_000) {
      formattedNumber = `${(abs / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
    } else {
      formattedNumber = `${(abs / 1000).toFixed(1).replace(/\.0$/, "")}k`;
    }
  } else {
    formattedNumber = abs.toLocaleString("en-US", {
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: isWhole ? 0 : 2,
    });
  }

  const sign =
    amount < 0 ? "−" : options?.showSign && amount > 0 ? "+" : "";

  if (currency === "AED") {
    return `${sign}AED ${formattedNumber}`;
  }
  return `${sign}${meta.symbol} ${formattedNumber}`;
}

export function filterByDateRange(
  transactions: Transaction[],
  range: DateRange,
  referenceDate: Date = new Date()
): Transaction[] {
  if (range === "all") return [...transactions];

  const startOfToday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  if (range === "today") {
    const todayKey = getLocalDateKey(startOfToday);
    return transactions.filter((tx) => getLocalDateKey(tx.createdAt) === todayKey);
  }

  if (range === "week") {
    // Rolling 7-day window ending today (inclusive)
    const start = new Date(
      startOfToday.getFullYear(),
      startOfToday.getMonth(),
      startOfToday.getDate() - 6
    ).getTime();
    const end = startOfToday.getTime() + 86_400_000 - 1;
    return transactions.filter((tx) => {
      const ts = new Date(tx.createdAt).getTime();
      return !Number.isNaN(ts) && ts >= start && ts <= end;
    });
  }

  // "month": current calendar month
  const monthKey = getLocalMonthKey(startOfToday);
  return transactions.filter((tx) => getLocalMonthKey(tx.createdAt) === monthKey);
}

export function calculateSummary(
  transactions: Transaction[],
  targetDate?: Date
): FinancialSummary {
  const filterKey = targetDate ? getLocalDateKey(targetDate) : null;
  let income = 0;
  let expenses = 0;
  let pendingCredit = 0;
  let pendingPayables = 0;
  let pendingCount = 0;
  let count = 0;

  for (const tx of transactions) {
    if (!Number.isFinite(tx.amount) || tx.amount <= 0) continue;
    if (filterKey && getLocalDateKey(tx.createdAt) !== filterKey) continue;
    count += 1;
    const remaining = getTransactionRemaining(tx);
    if (tx.type === "income") {
      income += tx.amount;
      if (remaining > 0) {
        pendingCredit += remaining;
        pendingCount += 1;
      }
    } else {
      expenses += tx.amount;
      if (remaining > 0) {
        pendingPayables += remaining;
      }
    }
  }

  income = roundMoney(income);
  expenses = roundMoney(expenses);
  return {
    income,
    expenses,
    netProfit: roundMoney(income - expenses),
    pendingCredit: roundMoney(pendingCredit),
    pendingPayables: roundMoney(pendingPayables),
    pendingCount,
    count,
  };
}

export function calculateDailySeries(
  transactions: Transaction[],
  days = 7,
  referenceDate: Date = new Date(),
  language: Language = "en"
): DailySeriesPoint[] {
  const buckets = new Map<string, { income: number; expenses: number; label: string }>();
  const orderedKeys: string[] = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() - i
    );
    const key = getLocalDateKey(d);
    const label = d.toLocaleDateString(language === "ur" ? "ur-PK" : "en-US", {
      weekday: days <= 7 ? "short" : undefined,
      day: days > 7 ? "numeric" : undefined,
    });
    orderedKeys.push(key);
    buckets.set(key, { income: 0, expenses: 0, label });
  }

  for (const tx of transactions) {
    if (!Number.isFinite(tx.amount) || tx.amount <= 0) continue;
    const key = getLocalDateKey(tx.createdAt);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    if (tx.type === "income") {
      bucket.income += tx.amount;
    } else {
      bucket.expenses += tx.amount;
    }
  }

  return orderedKeys.map((dateKey) => {
    const b = buckets.get(dateKey)!;
    const income = roundMoney(b.income);
    const expenses = roundMoney(b.expenses);
    return {
      dateKey,
      label: b.label,
      income,
      expenses,
      netProfit: roundMoney(income - expenses),
    };
  });
}

export function calculateCategoryBreakdown(
  transactions: Transaction[],
  type: TransactionType | "all" = "expense"
): CategoryBreakdownItem[] {
  const totals = new Map<TransactionCategory, { total: number; count: number }>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (!Number.isFinite(tx.amount) || tx.amount <= 0) continue;
    if (type !== "all" && tx.type !== type) continue;
    const prev = totals.get(tx.category) ?? { total: 0, count: 0 };
    totals.set(tx.category, {
      total: prev.total + tx.amount,
      count: prev.count + 1,
    });
    grandTotal += tx.amount;
  }

  if (grandTotal <= 0) return [];

  return Array.from(totals.entries())
    .map(([category, { total, count }]) => {
      const rounded = roundMoney(total);
      return {
        category,
        total: rounded,
        count,
        percentage: Math.round((rounded / grandTotal) * 1000) / 10,
      };
    })
    .sort((a, b) => b.total - a.total);
}

export function groupTransactionsByParty(
  transactions: Transaction[]
): PartySummary[] {
  const map = new Map<string, PartySummary>();

  const sorted = [...transactions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  for (const tx of sorted) {
    const rawName = (tx.partyName ?? "").trim();
    if (!rawName) continue;
    const key = rawName.toLowerCase();

    let party = map.get(key);
    if (!party) {
      party = {
        key,
        name: rawName,
        phone: tx.partyPhone?.trim() ?? "",
        totalBusiness: 0,
        totalReceivableAmount: 0,
        totalPayableAmount: 0,
        totalPaid: 0,
        receivableDue: 0,
        payableDue: 0,
        remainingDue: 0,
        pendingCount: 0,
        transactions: [],
        lastActivityAt: tx.createdAt,
      };
      map.set(key, party);
    }

    if (!party.phone && tx.partyPhone?.trim()) {
      party.phone = tx.partyPhone.trim();
    }

    const paid = getTransactionPaid(tx);
    const remaining = getTransactionRemaining(tx);

    party.totalBusiness = roundMoney(party.totalBusiness + tx.amount);
    party.totalPaid = roundMoney(party.totalPaid + paid);

    if (tx.type === "income") {
      party.totalReceivableAmount = roundMoney(party.totalReceivableAmount + tx.amount);
      if (remaining > 0) {
        party.receivableDue = roundMoney(party.receivableDue + remaining);
        party.pendingCount += 1;
      }
    } else {
      party.totalPayableAmount = roundMoney(party.totalPayableAmount + tx.amount);
      if (remaining > 0) {
        party.payableDue = roundMoney(party.payableDue + remaining);
        party.pendingCount += 1;
      }
    }

    party.remainingDue = roundMoney(party.receivableDue - party.payableDue);
    party.transactions.push(tx);
  }

  return Array.from(map.values()).sort((a, b) => {
    const dueDiff = Math.abs(b.remainingDue) - Math.abs(a.remainingDue);
    if (dueDiff !== 0) return dueDiff;
    return new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime();
  });
}

/**
 * Allocates a partial or full payment across a party's oldest pending transactions.
 * Prioritizes pending receivables (income) if targetType === "income", else payables (expense).
 */
export function applyPartyPayment(
  transactions: Transaction[],
  partyKey: string,
  paymentAmount: number,
  targetType: TransactionType = "income"
): { updated: Transaction[]; appliedAmount: number } {
  const normalizedKey = partyKey.trim().toLowerCase();
  let remainingPayment = roundMoney(Math.max(0, paymentAmount));
  if (remainingPayment <= 0) {
    return { updated: transactions, appliedAmount: 0 };
  }

  const eligibleIds = transactions
    .filter(
      (tx) =>
        (tx.partyName ?? "").trim().toLowerCase() === normalizedKey &&
        tx.type === targetType &&
        getTransactionRemaining(tx) > 0
    )
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .map((tx) => tx.id);

  const allocation = new Map<string, number>();
  let appliedTotal = 0;

  for (const id of eligibleIds) {
    if (remainingPayment <= 0) break;
    const tx = transactions.find((item) => item.id === id)!;
    const due = getTransactionRemaining(tx);
    const applyHere = roundMoney(Math.min(due, remainingPayment));
    allocation.set(id, applyHere);
    remainingPayment = roundMoney(remainingPayment - applyHere);
    appliedTotal = roundMoney(appliedTotal + applyHere);
  }

  if (appliedTotal <= 0) {
    return { updated: transactions, appliedAmount: 0 };
  }

  const updated = transactions.map((tx) => {
    const add = allocation.get(tx.id);
    if (!add) return tx;
    const nextPaid = roundMoney(Math.min(tx.amount, getTransactionPaid(tx) + add));
    const isSettled = nextPaid >= tx.amount - 0.005;
    return {
      ...tx,
      paidAmount: isSettled ? tx.amount : nextPaid,
      status: (isSettled ? "paid" : "pending") as PaymentStatus,
    };
  });

  return { updated, appliedAmount: appliedTotal };
}

export function filterTransactions(
  transactions: Transaction[],
  filters: {
    query?: string;
    type?: TransactionType | "all";
    category?: TransactionCategory | "all";
    status?: PaymentStatus | "all";
  }
): Transaction[] {
  const q = (filters.query ?? "").trim().toLowerCase();
  const typeFilter = filters.type ?? "all";
  const categoryFilter = filters.category ?? "all";
  const statusFilter = filters.status ?? "all";

  return [...transactions]
    .filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (categoryFilter !== "all" && tx.category !== categoryFilter) return false;
      if (statusFilter !== "all" && tx.status !== statusFilter) return false;
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.type.toLowerCase().includes(q) ||
        tx.source.toLowerCase().includes(q) ||
        tx.status.toLowerCase().includes(q) ||
        (tx.partyName ?? "").toLowerCase().includes(q) ||
        (tx.partyPhone ?? "").toLowerCase().includes(q) ||
        String(tx.amount).includes(q)
      );
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function computeProfitInsight(
  allTransactions: Transaction[],
  range: DateRange,
  currency: CurrencyCode,
  language: Language,
  referenceDate: Date = new Date()
): ProfitInsight {
  if (allTransactions.length === 0) {
    return {
      tone: "neutral",
      message:
        language === "ur"
          ? "ذہین منافع تجزیہ کے لیے اپنی پہلی فروخت، خرچ یا ادھار رسید درج کریں۔"
          : "Log your first sale, expense, or udhar entry to unlock live profit insights.",
    };
  }

  const periodTxs = filterByDateRange(allTransactions, range, referenceDate);
  const summary = calculateSummary(periodTxs);

  // 1. Check week-over-week profit comparison when meaningful
  if (range === "week" || range === "today" || range === "all") {
    const startOfToday = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    );
    const prevWeekEnd = startOfToday.getTime() - 6 * 86_400_000 - 1;
    const prevWeekStart = prevWeekEnd - 7 * 86_400_000 + 1;
    const thisWeekTxs = filterByDateRange(allTransactions, "week", referenceDate);
    const prevWeekTxs = allTransactions.filter((tx) => {
      const ts = new Date(tx.createdAt).getTime();
      return !Number.isNaN(ts) && ts >= prevWeekStart && ts <= prevWeekEnd;
    });

    if (thisWeekTxs.length > 0 && prevWeekTxs.length > 0) {
      const thisNet = calculateSummary(thisWeekTxs).netProfit;
      const prevNet = calculateSummary(prevWeekTxs).netProfit;
      if (Math.abs(prevNet) > 0) {
        const pct = Math.round(((thisNet - prevNet) / Math.abs(prevNet)) * 100);
        if (Math.abs(pct) >= 1) {
          const isUp = pct > 0;
          return {
            tone: isUp ? "positive" : "warning",
            message:
              language === "ur"
                ? isUp
                  ? `پچھلے ہفتے کے مقابلے میں آپ کا منافع ${pct}% زیادہ ہے۔`
                  : `پچھلے ہفتے کے مقابلے میں آپ کا منافع ${Math.abs(pct)}% کم ہے۔`
                : isUp
                ? `Your profit is up ${pct}% compared to last week.`
                : `Your profit is down ${Math.abs(pct)}% compared to last week.`,
          };
        }
      }
    }
  }

  // 2. Highlight top expense category share if expenses dominate or exist
  const expenseSplit = calculateCategoryBreakdown(periodTxs, "expense");
  if (expenseSplit.length > 0 && expenseSplit[0].percentage >= 30) {
    const top = expenseSplit[0];
    const periodLabelEn =
      range === "today"
        ? "today"
        : range === "week"
        ? "this week"
        : range === "month"
        ? "this month"
        : "overall";
    const periodLabelUr =
      range === "today"
        ? "آج"
        : range === "week"
        ? "اس ہفتے"
        : range === "month"
        ? "اس مہینے"
        : "مجموعی طور پر";
    const urCats: Record<TransactionCategory, string> = {
      Sales: "فروخت",
      Supplies: "سامان",
      Food: "کھانا",
      Transport: "سفر",
      Bills: "بل",
      Other: "دیگر",
    };

    return {
      tone: top.percentage >= 60 ? "warning" : "neutral",
      message:
        language === "ur"
          ? `${periodLabelUr} آپ کے اخراجات کا ${Math.round(top.percentage)}% حصہ ${urCats[top.category]} پر خرچ ہوا۔`
          : `${top.category} accounts for ${Math.round(top.percentage)}% of your expenses ${periodLabelEn}.`,
    };
  }

  // 3. Highlight pending Udhar to collect
  if (summary.pendingCredit > 0) {
    const amt = formatCurrency(summary.pendingCredit, currency);
    return {
      tone: "warning",
      message:
        language === "ur"
          ? `${amt} ادھار وصول ہونا باقی ہے — واٹس ایپ یاد دہانی بھیجیں۔`
          : `${amt} in pending udhar is waiting to be collected.`,
    };
  }

  // 4. Highlight net profit margin when positive income exists
  if (summary.income > 0) {
    const margin = Math.round((summary.netProfit / summary.income) * 100);
    return {
      tone: margin >= 0 ? "positive" : "warning",
      message:
        language === "ur"
          ? margin >= 0
            ? `آپ نے آمدنی کا ${margin}% خالص منافع کے طور پر بچایا۔`
            : `اس مدت کے اخراجات آمدنی سے زیادہ ہیں۔`
          : margin >= 0
          ? `You kept ${margin}% of your income as net profit in this period.`
          : `Expenses exceeded income in this period by ${formatCurrency(Math.abs(summary.netProfit), currency)}.`,
    };
  }

  return {
    tone: "neutral",
    message:
      language === "ur"
        ? "اس مدت کے مکمل تجزیے کے لیے اپنی فروخت بھی درج کریں۔"
        : "Add your income entries to see profit margins for this period.",
  };
}

export function buildWhatsAppUrl(phone: string | undefined, message: string): string {
  const digits = (phone ?? "").replace(/\D/g, "");
  const encoded = encodeURIComponent(message);
  if (digits.length >= 7 && digits.length <= 15) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function buildTransactionWhatsAppMessage(
  tx: Transaction,
  currency: CurrencyCode,
  language: Language
): string {
  const remaining = getTransactionRemaining(tx);
  const dateStr = new Date(tx.createdAt).toLocaleDateString(
    language === "ur" ? "ur-PK" : "en-US",
    { day: "numeric", month: "short", year: "numeric" }
  );
  const totalStr = formatCurrency(tx.amount, currency);
  const dueStr = formatCurrency(remaining, currency);

  if (language === "ur") {
    const greeting = tx.partyName ? `السلام علیکم ${tx.partyName}،` : "السلام علیکم،";
    if (remaining > 0) {
      return (
        `${greeting}\n` +
        `SnapProfit ادائیگی کی یاد دہانی:\n` +
        `تفصیل: ${tx.title}\n` +
        `تاریخ: ${dateStr}\n` +
        `کل رقم: ${totalStr}\n` +
        `باقی ادھار: ${dueStr}\n` +
        `براہ کرم سہولت کے مطابق ادائیگی کر دیں۔ شکریہ!`
      );
    }
    return (
      `${greeting}\n` +
      `SnapProfit رسید:\n` +
      `تفصیل: ${tx.title}\n` +
      `تاریخ: ${dateStr}\n` +
      `رقم: ${totalStr} (ادا شدہ)\n` +
      `آپ کے تعاون کا شکریہ!`
    );
  }

  const greeting = tx.partyName ? `Assalam-o-Alaikum ${tx.partyName},` : "Hello,";
  if (remaining > 0) {
    return (
      `${greeting}\n` +
      `Friendly payment reminder from SnapProfit:\n` +
      `Item: ${tx.title}\n` +
      `Date: ${dateStr}\n` +
      `Total: ${totalStr}\n` +
      `Remaining Balance Due: ${dueStr}\n` +
      `Thank you!`
    );
  }
  return (
    `${greeting}\n` +
    `SnapProfit Receipt:\n` +
    `Item: ${tx.title}\n` +
    `Date: ${dateStr}\n` +
    `Amount: ${totalStr} (Paid)\n` +
    `Thank you for your business!`
  );
}

export function buildPartyReminderMessage(
  party: PartySummary,
  currency: CurrencyCode,
  language: Language
): string {
  const todayStr = new Date().toLocaleDateString(
    language === "ur" ? "ur-PK" : "en-US",
    { day: "numeric", month: "short", year: "numeric" }
  );
  const businessStr = formatCurrency(party.totalBusiness, currency);
  const paidStr = formatCurrency(party.totalPaid, currency);
  const dueStr = formatCurrency(Math.abs(party.remainingDue), currency);

  if (language === "ur") {
    return (
      `السلام علیکم ${party.name}،\n` +
      `SnapProfit کھاتہ تفصیل (${todayStr}):\n` +
      `کل کاروبار: ${businessStr}\n` +
      `وصول/ادا شدہ: ${paidStr}\n` +
      `${party.remainingDue >= 0 ? "باقی قابل وصول رقم" : "باقی قابل ادا رقم"}: ${dueStr}\n` +
      `شکریہ!`
    );
  }

  return (
    `Assalam-o-Alaikum ${party.name},\n` +
    `SnapProfit Account Summary (${todayStr}):\n` +
    `Total Business: ${businessStr}\n` +
    `Total Paid: ${paidStr}\n` +
    `${party.remainingDue >= 0 ? "Remaining Balance Due" : "Remaining Payable"}: ${dueStr}\n` +
    `Thank you for your business!`
  );
}

export function buildSummaryWhatsAppMessage(
  summary: FinancialSummary,
  range: DateRange,
  currency: CurrencyCode,
  language: Language
): string {
  const labelEn: Record<DateRange, string> = {
    today: "Today",
    week: "This Week",
    month: "This Month",
    all: "All Time",
  };
  const labelUr: Record<DateRange, string> = {
    today: "آج",
    week: "اس ہفتے",
    month: "اس مہینے",
    all: "مکمل ریکارڈ",
  };

  if (language === "ur") {
    return (
      `SnapProfit رپورٹ (${labelUr[range]}):\n` +
      `آمدنی: ${formatCurrency(summary.income, currency)}\n` +
      `اخراجات: ${formatCurrency(summary.expenses, currency)}\n` +
      `خالص منافع: ${formatCurrency(summary.netProfit, currency, { showSign: summary.netProfit > 0 })}\n` +
      `باقی ادھار: ${formatCurrency(summary.pendingCredit, currency)}`
    );
  }

  return (
    `SnapProfit Summary (${labelEn[range]}):\n` +
    `Income: ${formatCurrency(summary.income, currency)}\n` +
    `Expenses: ${formatCurrency(summary.expenses, currency)}\n` +
    `Net Profit: ${formatCurrency(summary.netProfit, currency, { showSign: summary.netProfit > 0 })}\n` +
    `Pending Udhar: ${formatCurrency(summary.pendingCredit, currency)}`
  );
}

function escapeCsvCell(value: string): string {
  // Neutralize spreadsheet formula injection when values start with =, +, -, @, tab, or CR
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildTransactionsCsv(
  transactions: Transaction[],
  currency: CurrencyCode
): string {
  const header = [
    "Date",
    "Time",
    "Type",
    "Title",
    "Category",
    "Party Name",
    "Party Phone",
    "Payment Status",
    "Paid Amount",
    "Balance Due",
    "Source",
    `Amount (${currency})`,
  ];
  const sorted = [...transactions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const rows = sorted.map((tx) => {
    const dt = new Date(tx.createdAt);
    const dateStr = Number.isNaN(dt.getTime()) ? "" : getLocalDateKey(dt);
    const timeStr = Number.isNaN(dt.getTime())
      ? ""
      : dt.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" });
    const statusLabel = tx.status === "pending" ? "Pending" : "Paid";
    const paid = getTransactionPaid(tx);
    const balanceDue = getTransactionRemaining(tx);

    return [
      escapeCsvCell(dateStr),
      escapeCsvCell(timeStr),
      escapeCsvCell(tx.type),
      escapeCsvCell(tx.title),
      escapeCsvCell(tx.category),
      escapeCsvCell(tx.partyName ?? ""),
      escapeCsvCell(tx.partyPhone ?? ""),
      escapeCsvCell(statusLabel),
      String(paid),
      String(balanceDue),
      escapeCsvCell(tx.source),
      String(tx.amount),
    ].join(",");
  });

  return [header.map(escapeCsvCell).join(","), ...rows].join("\n");
}

export function getRemainingFreeScans(
  aiScansUsed: number,
  isPro: boolean,
  limit = 50
): number {
  if (isPro) return Number.POSITIVE_INFINITY;
  const used = Math.max(0, Math.floor(aiScansUsed));
  return Math.max(0, limit - used);
}

export function canPerformAiScan(
  aiScansUsed: number,
  isPro: boolean,
  limit = 50
): boolean {
  if (isPro) return true;
  return Math.max(0, Math.floor(aiScansUsed)) < limit;
}

export function buildConfirmationSpeech(
  addedItems: Array<{
    type: TransactionType;
    amount: number;
    title: string;
    status?: PaymentStatus;
    partyName?: string;
  }>,
  periodNetProfit: number,
  currency: CurrencyCode,
  language: Language
): string {
  const totalIn = addedItems
    .filter((i) => i.type === "income")
    .reduce((acc, i) => acc + i.amount, 0);
  const totalOut = addedItems
    .filter((i) => i.type === "expense")
    .reduce((acc, i) => acc + i.amount, 0);
  const hasPending = addedItems.some((i) => i.status === "pending");

  const spokenCurrency =
    currency === "PKR"
      ? language === "ur"
        ? "روپے"
        : "rupees"
      : currency === "USD"
      ? "dollars"
      : currency === "EUR"
      ? "euros"
      : "dirhams";

  const fmt = (n: number) =>
    Math.abs(roundMoney(n)).toLocaleString("en-US");

  if (language === "ur") {
    const parts: string[] = [];
    if (totalIn > 0) {
      parts.push(
        `${fmt(totalIn)} ${spokenCurrency} ${hasPending ? "ادھار آمدنی" : "آمدنی"} شامل کر دی گئی`
      );
    }
    if (totalOut > 0) {
      parts.push(
        `${fmt(totalOut)} ${spokenCurrency} ${hasPending ? "ادھار خرچ" : "خرچ"} شامل کر دیا گیا`
      );
    }
    const profitWord = periodNetProfit < 0 ? "نقصان" : "منافع";
    parts.push(`خالص ${profitWord} ${fmt(periodNetProfit)} ${spokenCurrency} ہے`);
    return parts.join("۔ ");
  }

  const parts: string[] = [];
  if (totalIn > 0) {
    parts.push(`Added ${fmt(totalIn)} ${hasPending ? "pending credit" : "income"}`);
  }
  if (totalOut > 0) {
    parts.push(`Added ${fmt(totalOut)} ${hasPending ? "pending expense" : "expense"}`);
  }
  parts.push(
    `Net profit is ${periodNetProfit < 0 ? "minus " : ""}${fmt(periodNetProfit)} ${spokenCurrency}`
  );
  return parts.join(". ");
}

export function getDefaultState(): PersistedState {
  return {
    transactions: [],
    fixedBills: [],
    aiScansUsed: 0,
    isPro: false,
    currency: "PKR",
    language: "en",
    voiceMuted: false,
  };
}

export function parseStoredState(raw: string | null): PersistedState {
  const fallback = getDefaultState();
  if (!raw) return fallback;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fallback;
    const obj = parsed as Record<string, unknown>;

    const currency: CurrencyCode =
      obj.currency === "USD" || obj.currency === "AED" || obj.currency === "EUR" || obj.currency === "PKR"
        ? obj.currency
        : "PKR";
    const language: Language = obj.language === "ur" ? "ur" : "en";
    const voiceMuted = Boolean(obj.voiceMuted);
    const isPro = Boolean(obj.isPro);
    const aiScansUsed =
      typeof obj.aiScansUsed === "number" && Number.isFinite(obj.aiScansUsed) && obj.aiScansUsed >= 0
        ? Math.floor(obj.aiScansUsed)
        : 0;

    const validTransactions: Transaction[] = [];
    if (Array.isArray(obj.transactions)) {
      for (const item of obj.transactions) {
        if (!item || typeof item !== "object") continue;
        const t = item as Record<string, unknown>;
        const amount = Number(t.amount);
        const type: TransactionType | null =
          t.type === "income" ? "income" : t.type === "expense" ? "expense" : null;
        const category: TransactionCategory = CATEGORIES.includes(t.category as TransactionCategory)
          ? (t.category as TransactionCategory)
          : "Other";
        const source: EntrySource =
          t.source === "voice" ||
          t.source === "receipt" ||
          t.source === "text" ||
          t.source === "manual" ||
          t.source === "bill"
            ? t.source
            : "text";
        const status: PaymentStatus = t.status === "pending" ? "pending" : "paid";
        const rawPaid = Number(t.paidAmount);
        const paidAmount =
          status === "paid"
            ? amount
            : Number.isFinite(rawPaid) && rawPaid >= 0
            ? roundMoney(Math.min(amount, rawPaid))
            : 0;
        const finalStatus: PaymentStatus =
          status === "pending" && paidAmount >= amount - 0.005 ? "paid" : status;
        const partyName =
          typeof t.partyName === "string" && t.partyName.trim()
            ? t.partyName.trim().slice(0, 80)
            : undefined;
        const partyPhone =
          typeof t.partyPhone === "string" && t.partyPhone.trim()
            ? t.partyPhone.trim().slice(0, 24)
            : undefined;
        const createdAt =
          typeof t.createdAt === "string" && !Number.isNaN(new Date(t.createdAt).getTime())
            ? t.createdAt
            : null;
        const id = typeof t.id === "string" && t.id.trim() ? t.id : "";
        const title = typeof t.title === "string" ? t.title.trim() : "";

        if (!type || !Number.isFinite(amount) || amount <= 0 || !createdAt || !id) continue;
        validTransactions.push({
          id,
          type,
          amount: roundMoney(amount),
          title: title || (type === "income" ? "Income entry" : "Expense entry"),
          category,
          source,
          status: finalStatus,
          paidAmount: finalStatus === "paid" ? roundMoney(amount) : paidAmount,
          ...(partyName ? { partyName } : {}),
          ...(partyPhone ? { partyPhone } : {}),
          createdAt,
        });
      }
    }

    const validBills: FixedBill[] = [];
    if (Array.isArray(obj.fixedBills)) {
      for (const b of obj.fixedBills) {
        if (!b || typeof b !== "object") continue;
        const rec = b as Record<string, unknown>;
        const id = typeof rec.id === "string" && rec.id.trim() ? rec.id : "";
        const title = typeof rec.title === "string" ? rec.title.trim().slice(0, 80) : "";
        const amount = Number(rec.amount);
        const category: TransactionCategory = CATEGORIES.includes(rec.category as TransactionCategory)
          ? (rec.category as TransactionCategory)
          : "Bills";
        const lastLoggedMonth =
          typeof rec.lastLoggedMonth === "string" && /^\d{4}-\d{2}$/.test(rec.lastLoggedMonth)
            ? rec.lastLoggedMonth
            : undefined;
        if (!id || !title || !Number.isFinite(amount) || amount <= 0) continue;
        validBills.push({
          id,
          title,
          amount: roundMoney(amount),
          category,
          ...(lastLoggedMonth ? { lastLoggedMonth } : {}),
        });
      }
    }

    return {
      transactions: validTransactions,
      fixedBills: validBills,
      aiScansUsed,
      isPro,
      currency,
      language,
      voiceMuted,
    };
  } catch {
    return fallback;
  }
}
