import test from "node:test";
import assert from "node:assert/strict";
import {
  applyPartyPayment,
  buildConfirmationSpeech,
  buildPartyReminderMessage,
  buildTransactionWhatsAppMessage,
  buildTransactionsCsv,
  buildWhatsAppUrl,
  calculateCategoryBreakdown,
  calculateDailySeries,
  calculateSummary,
  canPerformAiScan,
  computeProfitInsight,
  filterByDateRange,
  filterTransactions,
  formatCurrency,
  getRemainingFreeScans,
  groupTransactionsByParty,
  parseStoredState,
  type Transaction,
} from "./finance";

const REF_DATE = new Date(2026, 11, 18, 12, 0, 0); // Dec 18, 2026 local

const SAMPLE_TXS: Transaction[] = [
  {
    id: "t1",
    type: "income",
    amount: 5000,
    title: "Evening shop sales",
    category: "Sales",
    source: "voice",
    status: "paid",
    paidAmount: 5000,
    createdAt: new Date(2026, 11, 18, 10, 30, 0).toISOString(),
  },
  {
    id: "t2",
    type: "income",
    amount: 15000,
    title: "5 bags sold",
    category: "Sales",
    source: "voice",
    status: "pending",
    paidAmount: 5000,
    partyName: "Ali Traders",
    partyPhone: "+92 300 1234567",
    createdAt: new Date(2026, 11, 18, 11, 0, 0).toISOString(),
  },
  {
    id: "t3",
    type: "expense",
    amount: 800,
    title: "Tea and lunch",
    category: "Food",
    source: "text",
    status: "paid",
    paidAmount: 800,
    createdAt: new Date(2026, 11, 18, 11, 15, 0).toISOString(),
  },
  {
    id: "t4",
    type: "expense",
    amount: 1200,
    title: "Fuel refill",
    category: "Transport",
    source: "receipt",
    status: "paid",
    paidAmount: 1200,
    createdAt: new Date(2026, 11, 16, 9, 0, 0).toISOString(),
  },
  {
    id: "t5",
    type: "income",
    amount: 4000,
    title: "Old order",
    category: "Sales",
    source: "manual",
    status: "pending",
    paidAmount: 0,
    partyName: "ali traders",
    createdAt: new Date(2026, 11, 10, 14, 0, 0).toISOString(),
  },
  {
    id: "t6",
    type: "income",
    amount: 6000,
    title: "Last month order",
    category: "Sales",
    source: "manual",
    status: "paid",
    paidAmount: 6000,
    createdAt: new Date(2026, 10, 12, 14, 0, 0).toISOString(),
  },
];

test("calculateSummary computes totals and pending udhar accurately", () => {
  const today = calculateSummary(SAMPLE_TXS, REF_DATE);
  assert.equal(today.income, 20000);
  assert.equal(today.expenses, 800);
  assert.equal(today.netProfit, 19200);
  assert.equal(today.pendingCredit, 10000); // 15000 - 5000 partial
  assert.equal(today.pendingCount, 1);
});

test("filterByDateRange supports today, week, month, and all", () => {
  assert.equal(filterByDateRange(SAMPLE_TXS, "today", REF_DATE).length, 3);
  assert.equal(filterByDateRange(SAMPLE_TXS, "week", REF_DATE).length, 4);
  assert.equal(filterByDateRange(SAMPLE_TXS, "month", REF_DATE).length, 5);
  assert.equal(filterByDateRange(SAMPLE_TXS, "all", REF_DATE).length, 6);
});

test("groupTransactionsByParty merges case-insensitive names and computes balances", () => {
  const parties = groupTransactionsByParty(SAMPLE_TXS);
  assert.equal(parties.length, 1);
  const ali = parties[0];
  assert.equal(ali.key, "ali traders");
  assert.equal(ali.totalBusiness, 19000);
  assert.equal(ali.totalPaid, 5000);
  assert.equal(ali.remainingDue, 14000);
  assert.equal(ali.pendingCount, 2);
  assert.equal(ali.phone, "+92 300 1234567");
});

test("applyPartyPayment settles oldest pending entries first", () => {
  const { updated, appliedAmount } = applyPartyPayment(
    SAMPLE_TXS,
    "ali traders",
    6000,
    "income"
  );
  assert.equal(appliedAmount, 6000);
  const oldOrder = updated.find((t) => t.id === "t5")!;
  const newOrder = updated.find((t) => t.id === "t2")!;
  assert.equal(oldOrder.status, "paid");
  assert.equal(oldOrder.paidAmount, 4000);
  assert.equal(newOrder.status, "pending");
  assert.equal(newOrder.paidAmount, 7000); // 5000 + remaining 2000
});

test("WhatsApp builders sanitize phone numbers and format receipts/reminders", () => {
  const url = buildWhatsAppUrl("+92 300-1234567", "Hello Ali");
  assert.equal(url, "https://wa.me/923001234567?text=Hello%20Ali");

  const noPhoneUrl = buildWhatsAppUrl("", "Hello");
  assert.equal(noPhoneUrl, "https://wa.me/?text=Hello");

  const reminderEn = buildTransactionWhatsAppMessage(SAMPLE_TXS[1], "PKR", "en");
  assert.match(reminderEn, /Ali Traders/);
  assert.match(reminderEn, /Remaining Balance Due: ₨ 10,000/);

  const parties = groupTransactionsByParty(SAMPLE_TXS);
  const partyMsgUr = buildPartyReminderMessage(parties[0], "PKR", "ur");
  assert.match(partyMsgUr, /14,000/);
});

test("computeProfitInsight generates real insights for week-over-week, category share, and empty data", () => {
  const empty = computeProfitInsight([], "week", "PKR", "en", REF_DATE);
  assert.equal(empty.tone, "neutral");

  const wow = computeProfitInsight(SAMPLE_TXS, "week", "PKR", "en", REF_DATE);
  assert.match(wow.message, /% compared to last week/);

  const monthSplit = computeProfitInsight(
    [
      {
        id: "e1",
        type: "expense",
        amount: 4500,
        title: "Stock",
        category: "Supplies",
        source: "manual",
        status: "paid",
        paidAmount: 4500,
        createdAt: REF_DATE.toISOString(),
      },
    ],
    "month",
    "PKR",
    "en",
    REF_DATE
  );
  assert.match(monthSplit.message, /Supplies accounts for 100%/);
});

test("calculateDailySeries returns 7 ordered days ending on reference date", () => {
  const series = calculateDailySeries(SAMPLE_TXS, 7, REF_DATE, "en");
  assert.equal(series.length, 7);
  assert.equal(series[6].dateKey, "2026-12-18");
  assert.equal(series[6].netProfit, 19200);
});

test("calculateCategoryBreakdown sorts descending and sums to 100%", () => {
  const breakdown = calculateCategoryBreakdown(SAMPLE_TXS, "expense");
  assert.equal(breakdown[0].category, "Transport");
  assert.equal(breakdown[0].percentage, 60);
  assert.equal(breakdown[1].category, "Food");
  assert.equal(breakdown[1].percentage, 40);
});

test("filterTransactions searches by party name and payment status", () => {
  assert.equal(filterTransactions(SAMPLE_TXS, { query: "ali" }).length, 2);
  assert.equal(filterTransactions(SAMPLE_TXS, { status: "pending" }).length, 2);
  assert.equal(filterTransactions(SAMPLE_TXS, { status: "paid" }).length, 4);
});

test("formatCurrency renders all supported currencies cleanly", () => {
  assert.equal(formatCurrency(4200, "PKR"), "₨ 4,200");
  assert.equal(formatCurrency(-850, "USD"), "−$ 850");
  assert.equal(formatCurrency(125.5, "EUR", { showSign: true }), "+€ 125.50");
  assert.equal(formatCurrency(300, "AED"), "AED 300");
});

test("paywall scan limit allows exactly 50 free scans and unlocks for Pro", () => {
  assert.equal(canPerformAiScan(0, false, 50), true);
  assert.equal(getRemainingFreeScans(3, false, 50), 47);
  assert.equal(canPerformAiScan(49, false, 50), true);
  assert.equal(getRemainingFreeScans(49, false, 50), 1);
  assert.equal(canPerformAiScan(50, false, 50), false);
  assert.equal(getRemainingFreeScans(50, false, 50), 0);
  assert.equal(canPerformAiScan(120, true, 50), true);
  assert.equal(getRemainingFreeScans(120, true, 50), Number.POSITIVE_INFINITY);
});

test("buildTransactionsCsv includes Party Name, Payment Status, Paid, Balance Due and neutralizes formulas", () => {
  const csv = buildTransactionsCsv(
    [
      {
        id: "x1",
        type: "income",
        amount: 15000,
        title: '=SUM(A1:A2) "Test"',
        category: "Sales",
        source: "voice",
        status: "pending",
        paidAmount: 5000,
        partyName: "Ali Traders",
        partyPhone: "+923001234567",
        createdAt: REF_DATE.toISOString(),
      },
    ],
    "PKR"
  );
  assert.match(csv, /"Party Name"/);
  assert.match(csv, /"Payment Status"/);
  assert.match(csv, /"Pending"/);
  assert.match(csv, /"Ali Traders"/);
  assert.match(csv, /5000,10000/);
  assert.match(csv, /"'=SUM\(A1:A2\) ""Test"""/);
});

test("buildConfirmationSpeech formats English and Urdu Udhar confirmations", () => {
  const en = buildConfirmationSpeech(
    [{ type: "income", amount: 15000, title: "Bags", status: "pending" }],
    15000,
    "PKR",
    "en"
  );
  assert.match(en, /pending credit/);

  const ur = buildConfirmationSpeech(
    [{ type: "income", amount: 15000, title: "بیگ", status: "pending" }],
    15000,
    "PKR",
    "ur"
  );
  assert.match(ur, /ادھار آمدنی/);
});

test("parseStoredState migrates legacy entries safely and loads fixedBills", () => {
  const hydrated = parseStoredState(
    JSON.stringify({
      transactions: [
        {
          id: "legacy1",
          type: "income",
          amount: 1000,
          title: "Legacy sale",
          category: "Sales",
          source: "voice",
          createdAt: REF_DATE.toISOString(),
        },
      ],
      fixedBills: [
        { id: "b1", title: "Shop Rent", amount: 25000, category: "Bills", lastLoggedMonth: "2026-12" },
      ],
      aiScansUsed: 1,
      isPro: false,
      currency: "PKR",
      language: "en",
      voiceMuted: false,
    })
  );
  assert.equal(hydrated.transactions.length, 1);
  assert.equal(hydrated.transactions[0].status, "paid");
  assert.equal(hydrated.transactions[0].paidAmount, 1000);
  assert.equal(hydrated.fixedBills.length, 1);
  assert.equal(hydrated.fixedBills[0].title, "Shop Rent");
});
