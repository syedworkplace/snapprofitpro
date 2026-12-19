import type { DateRange, Language, TransactionCategory } from "./finance";

export const TRANSLATIONS: Record<
  Language,
  {
    appName: string;
    todayNetProfit: string;
    todayLoss: string;
    periodNetProfit: Record<DateRange, string>;
    periodNetLoss: Record<DateRange, string>;
    periodLabels: Record<DateRange, string>;
    income: string;
    expenses: string;
    currency: string;
    pendingCreditTitle: string;
    pendingPayableNote: (amt: string) => string;
    pendingEntriesCount: (n: number) => string;
    allSettled: string;
    markPaid: string;
    paidLabel: string;
    pendingLabel: string;
    partialLabel: string;
    dueLabel: string;
    tapAndSpeak: string;
    listeningNow: string;
    processingAi: string;
    voiceHint: string;
    liveTranscriptLabel: string;
    transcriptPlaceholder: string;
    addEntry: string;
    manualEntry: string;
    scanReceipt: string;
    scanningReceipt: string;
    scanHint: string;
    freeScansLeft: (remaining: number, limit: number) => string;
    proActive: string;
    upgrade: string;
    proBadge: string;
    feedbackBtn: string;
    feedbackTitle: string;
    feedbackSubtitle: string;
    feedbackTypes: { feature: string; bug: string; general: string };
    feedbackPlaceholder: string;
    feedbackSendWhatsApp: string;
    paywallReasonLimit: string;
    paywallReasonWhatsapp: string;
    paywallReasonCsv: string;
    paywallReasonDateRange: string;
    paywallReasonFixedBills: string;
    periodEntries: Record<DateRange, string>;
    noTodayTitle: string;
    noTodayBody: string;
    deleteEntry: string;
    editEntry: string;
    whatsappShare: string;
    whatsappSummary: string;
    whatsappReminder: string;
    navHome: string;
    navParties: string;
    navAnalytics: string;
    navHistory: string;
    partiesTitle: string;
    partiesSubtitle: string;
    partiesSearchPlaceholder: string;
    filterReceivable: string;
    filterPayable: string;
    noPartiesTitle: string;
    noPartiesBody: string;
    backToParties: string;
    totalBusiness: string;
    totalPaid: string;
    remainingDue: string;
    remainingPayable: string;
    recordPayment: string;
    paymentAmountPlaceholder: string;
    applyPayment: string;
    markAllPaid: string;
    customerPhone: string;
    savePhone: string;
    partyLedgerTitle: string;
    analyticsTitle: string;
    analyticsSubtitle: string;
    profitTrendTitle: Record<DateRange, string>;
    categoryBreakdown: string;
    expenseSplit: string;
    incomeSplit: string;
    noChartData: string;
    noCategoryData: string;
    totalPeriodIncome: string;
    totalPeriodExpense: string;
    totalPeriodNet: string;
    smartInsightLabel: string;
    fixedBillsTitle: string;
    fixedBillsSubtitle: string;
    addBill: string;
    billNamePlaceholder: string;
    billAmountPlaceholder: string;
    logThisMonth: string;
    loggedMonthBadge: string;
    noFixedBills: string;
    deleteBill: string;
    quickBillPresets: string[];
    historyTitle: string;
    historySubtitle: string;
    searchPlaceholder: string;
    all: string;
    exportCsv: string;
    noHistoryTitle: string;
    noHistoryBody: string;
    noFilterMatches: string;
    settingsTitle: string;
    languageLabel: string;
    currencyLabel: string;
    voiceFeedbackLabel: string;
    voiceFeedbackOn: string;
    voiceFeedbackOff: string;
    planLabel: string;
    freePlanDesc: (used: number, limit: number) => string;
    proPlanDesc: string;
    manageUpgrade: string;
    clearDataLabel: string;
    clearDataBtn: string;
    clearConfirmText: string;
    confirmClear: string;
    cancel: string;
    save: string;
    txModalAddTitle: string;
    txModalEditTitle: string;
    txTypeLabel: string;
    txTitleLabel: string;
    txTitlePlaceholder: string;
    txAmountLabel: string;
    txCategoryLabel: string;
    txStatusLabel: string;
    statusPaidOption: string;
    statusPendingOption: string;
    txPartyNameLabel: string;
    txPartyNamePlaceholder: string;
    txPartyPhoneLabel: string;
    txPartyPhonePlaceholder: string;
    txFormErrorAmount: string;
    txFormErrorTitle: string;
    paywallTitle: string;
    paywallSubtitle: string;
    paywallPrice: string;
    paywallBenefits: string[];
    subscribeNow: string;
    payTabGlobal: string;
    payTabLocal: string;
    payWithCardBtn: string;
    payCardNote: string;
    payLocalIntro: string;
    accountTitleLabel: string;
    copyNumber: string;
    copiedLabel: string;
    sendScreenshotWhatsapp: string;
    haveLicenseKey: string;
    licensePlaceholder: string;
    activateKey: string;
    activating: string;
    micUnavailable: string;
    micDenied: string;
    emptyInputError: string;
    receiptPreviewLabel: string;
    cancelScan: string;
    aiPoweredNote: string;
    speakerMute: string;
    speakerUnmute: string;
    openSettings: string;
    close: string;
    sourceVoice: string;
    sourceText: string;
    sourceReceipt: string;
    sourceManual: string;
    sourceBill: string;
    profitBadge: string;
    lossBadge: string;
    evenBadge: string;
    categories: Record<TransactionCategory, string>;
  }
> = {
  en: {
    appName: "SnapProfit",
    todayNetProfit: "Today's Net Profit",
    todayLoss: "Today's Net Loss",
    periodNetProfit: {
      today: "Today's Net Profit",
      week: "This Week's Net Profit",
      month: "This Month's Net Profit",
      all: "Total Net Profit",
    },
    periodNetLoss: {
      today: "Today's Net Loss",
      week: "This Week's Net Loss",
      month: "This Month's Net Loss",
      all: "Total Net Loss",
    },
    periodLabels: {
      today: "Today",
      week: "This Week",
      month: "This Month",
      all: "All Time",
    },
    income: "Income",
    expenses: "Expenses",
    currency: "Currency",
    pendingCreditTitle: "Pending Credit (Udhar to Collect)",
    pendingPayableNote: (amt) => `Payables owed: ${amt}`,
    pendingEntriesCount: (n) => `${n} pending ${n === 1 ? "entry" : "entries"}`,
    allSettled: "All settled",
    markPaid: "Mark Paid",
    paidLabel: "Paid",
    pendingLabel: "Pending Udhar",
    partialLabel: "Partial",
    dueLabel: "Due",
    tapAndSpeak: "Tap & Speak",
    listeningNow: "Listening... Tap to stop",
    processingAi: "Extracting entries...",
    voiceHint: "English, Urdu, or credit/udhar entries",
    liveTranscriptLabel: "Live Transcript / Quick Entry",
    transcriptPlaceholder: "e.g., Sold 5 bags to Ali Traders for 15,000 on udhar",
    addEntry: "Add Entry",
    manualEntry: "Manual / Udhar",
    scanReceipt: "Scan Receipt Photo",
    scanningReceipt: "Scanning receipt with AI...",
    scanHint: "Camera or gallery · detects paid/udhar & party name",
    freeScansLeft: (remaining, limit) => `${remaining}/${limit} free scans left`,
    proActive: "SnapProfit Pro",
    upgrade: "Upgrade",
    proBadge: "PRO",
    feedbackBtn: "Feedback / Request Feature",
    feedbackTitle: "Send Feedback",
    feedbackSubtitle: "Suggest a feature or report an issue directly via WhatsApp.",
    feedbackTypes: {
      feature: "Feature Request",
      bug: "Bug Report",
      general: "General Feedback",
    },
    feedbackPlaceholder: "Tell us what feature would help your business most...",
    feedbackSendWhatsApp: "Send via WhatsApp",
    paywallReasonLimit: "You've used all 50 free AI scans. Unlock unlimited scanning and every Pro feature.",
    paywallReasonWhatsapp: "1-Tap WhatsApp receipts & Udhar payment reminders are a SnapProfit Pro feature.",
    paywallReasonCsv: "Full CSV & profit report exports are included in SnapProfit Pro.",
    paywallReasonDateRange: "This Month and All Time history filters are included in SnapProfit Pro.",
    paywallReasonFixedBills: "Fixed Monthly Recurring Bills are included in SnapProfit Pro.",
    periodEntries: {
      today: "Today's Entries",
      week: "This Week's Entries",
      month: "This Month's Entries",
      all: "All Entries",
    },
    noTodayTitle: "No entries in this period",
    noTodayBody: "Speak an entry, scan a receipt, or add a manual Udhar transaction to track net profit.",
    deleteEntry: "Delete entry",
    editEntry: "Edit entry",
    whatsappShare: "Send receipt via WhatsApp",
    whatsappSummary: "Share report on WhatsApp",
    whatsappReminder: "Send WhatsApp Reminder",
    navHome: "Home",
    navParties: "Parties",
    navAnalytics: "Analytics",
    navHistory: "History",
    partiesTitle: "Parties & Khata",
    partiesSubtitle: "Customer & supplier ledgers with pending balances",
    partiesSearchPlaceholder: "Search customer or supplier...",
    filterReceivable: "To Collect",
    filterPayable: "To Pay",
    noPartiesTitle: "No customer or supplier ledgers yet",
    noPartiesBody: "Add a Party Name via voice (e.g., 'Sold 5,000 to Ali Traders on udhar'), receipt scan, or manual entry.",
    backToParties: "Back to Parties",
    totalBusiness: "Total Business",
    totalPaid: "Total Paid",
    remainingDue: "Balance Due",
    remainingPayable: "Amount Payable",
    recordPayment: "Record Partial Payment",
    paymentAmountPlaceholder: "Enter amount received",
    applyPayment: "Record",
    markAllPaid: "Mark All Paid",
    customerPhone: "WhatsApp Number",
    savePhone: "Save",
    partyLedgerTitle: "Ledger Transactions",
    analyticsTitle: "Profit Analytics",
    analyticsSubtitle: "Track profit trends, categories, and recurring fixed bills",
    profitTrendTitle: {
      today: "7-Day Net Profit Trend",
      week: "7-Day Net Profit",
      month: "30-Day Net Profit",
      all: "14-Day Net Profit Trend",
    },
    categoryBreakdown: "Category Breakdown",
    expenseSplit: "Expenses",
    incomeSplit: "Income",
    noChartData: "Log income or expenses to unlock your profit chart.",
    noCategoryData: "No transactions recorded for this period yet.",
    totalPeriodIncome: "Income",
    totalPeriodExpense: "Expenses",
    totalPeriodNet: "Net Profit",
    smartInsightLabel: "Smart Insight",
    fixedBillsTitle: "Fixed Monthly Bills",
    fixedBillsSubtitle: "Save recurring expenses and log them with one tap each month",
    addBill: "Save Bill",
    billNamePlaceholder: "Bill name (e.g., Shop Rent)",
    billAmountPlaceholder: "Amount",
    logThisMonth: "Log Now",
    loggedMonthBadge: "Logged this month",
    noFixedBills: "No recurring bills saved yet.",
    deleteBill: "Delete fixed bill",
    quickBillPresets: ["Shop Rent", "Internet", "Staff Salary", "Electricity"],
    historyTitle: "Transaction History",
    historySubtitle: "Search, filter, edit, and export your full ledger",
    searchPlaceholder: "Search title, party, category, or amount...",
    all: "All",
    exportCsv: "Export CSV",
    noHistoryTitle: "Your ledger is empty",
    noHistoryBody: "Every receipt scan, voice entry, and Udhar transaction will appear here with CSV export.",
    noFilterMatches: "No transactions match your current filter.",
    settingsTitle: "Settings",
    languageLabel: "Display & Voice Language",
    currencyLabel: "Default Currency",
    voiceFeedbackLabel: "Voice Speak-Back Confirmation",
    voiceFeedbackOn: "Active",
    voiceFeedbackOff: "Muted",
    planLabel: "Subscription Plan",
    freePlanDesc: (used, limit) => `Free Plan · ${used} of ${limit} AI scans used`,
    proPlanDesc: "SnapProfit Pro · Unlimited AI scans & voice entries",
    manageUpgrade: "Upgrade to Pro",
    clearDataLabel: "Local Storage Data",
    clearDataBtn: "Clear All Entries",
    clearConfirmText: "This removes all saved transactions from this device.",
    confirmClear: "Delete All",
    cancel: "Cancel",
    save: "Save Entry",
    txModalAddTitle: "Add Transaction",
    txModalEditTitle: "Edit Transaction",
    txTypeLabel: "Type",
    txTitleLabel: "Description / Item",
    txTitlePlaceholder: "e.g., 5 bags sold to Ali Traders",
    txAmountLabel: "Amount",
    txCategoryLabel: "Category",
    txStatusLabel: "Payment Status",
    statusPaidOption: "Paid (Settled)",
    statusPendingOption: "Pending (Udhar)",
    txPartyNameLabel: "Party / Customer Name (Optional)",
    txPartyNamePlaceholder: "e.g., Ali Traders",
    txPartyPhoneLabel: "Phone / WhatsApp Number (Optional)",
    txPartyPhonePlaceholder: "e.g., +92 300 1234567",
    txFormErrorAmount: "Please enter a valid positive amount.",
    txFormErrorTitle: "Please enter a short description.",
    paywallTitle: "Upgrade to SnapProfit Pro",
    paywallSubtitle: "Unlock unlimited AI scans plus WhatsApp reminders, CSV exports, full date filters, and recurring bills.",
    paywallPrice: "$4.99/mo · PKR 1,000/mo",
    paywallBenefits: [
      "Unlimited AI receipt scans & English/Urdu voice entries",
      "1-Tap WhatsApp receipts & Udhar payment reminders",
      "This Month & All Time filters + full CSV exports",
      "Fixed Monthly Recurring Bills quick logging",
    ],
    subscribeNow: "Pay with Card ($4.99/mo)",
    payTabGlobal: "Global Card / Apple Pay",
    payTabLocal: "Pakistan Local (PKR 1,000)",
    payWithCardBtn: "Pay with Card ($4.99/mo)",
    payCardNote: "Secure Visa, Mastercard, Apple Pay & Google Pay checkout. Instant License Key via email.",
    payLocalIntro: "Send PKR 1,000/mo via Easypaisa or JazzCash, then share your screenshot on WhatsApp to receive your License Key.",
    accountTitleLabel: "Account Title",
    copyNumber: "Copy Number",
    copiedLabel: "Copied!",
    sendScreenshotWhatsapp: "Send Screenshot on WhatsApp",
    haveLicenseKey: "Enter your Pro License Key to unlock",
    licensePlaceholder: "Enter license key",
    activateKey: "Activate",
    activating: "Checking...",
    micUnavailable: "Voice recognition isn't supported in this browser. Type your entry in the box below and tap Add Entry.",
    micDenied: "Microphone access was blocked or restricted here. Type directly in the box below and tap Add Entry.",
    emptyInputError: "Speak or type at least one transaction before adding.",
    receiptPreviewLabel: "Scanning receipt image",
    cancelScan: "Dismiss",
    aiPoweredNote: "AI receipt scanning and voice parsing run through the app's server connection.",
    speakerMute: "Mute voice speak-back",
    speakerUnmute: "Unmute voice speak-back",
    openSettings: "Open settings",
    close: "Close",
    sourceVoice: "Voice",
    sourceText: "Typed",
    sourceReceipt: "Receipt",
    sourceManual: "Manual",
    sourceBill: "Fixed Bill",
    profitBadge: "Positive",
    lossBadge: "Negative",
    evenBadge: "Break-even",
    categories: {
      Sales: "Sales",
      Supplies: "Supplies",
      Food: "Food",
      Transport: "Transport",
      Bills: "Bills",
      Other: "Other",
    },
  },
  ur: {
    appName: "SnapProfit",
    todayNetProfit: "آج کا خالص منافع",
    todayLoss: "آج کا خالص نقصان",
    periodNetProfit: {
      today: "آج کا خالص منافع",
      week: "اس ہفتے کا خالص منافع",
      month: "اس مہینے کا خالص منافع",
      all: "مکمل خالص منافع",
    },
    periodNetLoss: {
      today: "آج کا خالص نقصان",
      week: "اس ہفتے کا خالص نقصان",
      month: "اس مہینے کا خالص نقصان",
      all: "مکمل خالص نقصان",
    },
    periodLabels: {
      today: "آج",
      week: "اس ہفتے",
      month: "اس مہینے",
      all: "مکمل",
    },
    income: "آمدنی",
    expenses: "اخراجات",
    currency: "کرنسی",
    pendingCreditTitle: "باقی ادھار (وصول کرنے کے لیے)",
    pendingPayableNote: (amt) => `واجب الادا رقم: ${amt}`,
    pendingEntriesCount: (n) => `${n} باقی اندراجات`,
    allSettled: "سب ادا شدہ",
    markPaid: "ادا ہوگیا",
    paidLabel: "ادا شدہ",
    pendingLabel: "ادھار",
    partialLabel: "جزوی",
    dueLabel: "باقی",
    tapAndSpeak: "ٹیپ کریں اور بولیں",
    listeningNow: "سن رہے ہیں... روکنے کے لیے ٹیپ کریں",
    processingAi: "اندراجات نکالے جا رہے ہیں...",
    voiceHint: "اردو، انگریزی یا ادھار بولیں",
    liveTranscriptLabel: "لائیو ٹرانسکرپٹ / فوری اندراج",
    transcriptPlaceholder: "مثال: علی ٹریڈرز کو 15,000 کا مال ادھار بیچا",
    addEntry: "اندراج شامل کریں",
    manualEntry: "دستی / ادھار",
    scanReceipt: "رسید کی تصویر اسکین کریں",
    scanningReceipt: "AI سے رسید پڑھی جا رہی ہے...",
    scanHint: "کیمرہ یا گیلری · ادھار اور نام خودکار شناخت",
    freeScansLeft: (remaining, limit) => `${remaining}/${limit} مفت اسکین باقی`,
    proActive: "SnapProfit Pro",
    upgrade: "اپ گریڈ",
    proBadge: "PRO",
    feedbackBtn: "رائے / نیا فیچر تجویز کریں",
    feedbackTitle: "رائے اور تجاویز بھیجیں",
    feedbackSubtitle: "نیا فیچر تجویز کریں یا واٹس ایپ کے ذریعے مسئلہ بتائیں۔",
    feedbackTypes: {
      feature: "نئے فیچر کی درخواست",
      bug: "مسئلے کی رپورٹ",
      general: "عمومی رائے",
    },
    feedbackPlaceholder: "بتائیں کہ کون سا فیچر آپ کے کاروبار میں مدد کرے گا...",
    feedbackSendWhatsApp: "واٹس ایپ پر بھیجیں",
    paywallReasonLimit: "آپ کے 50 مفت AI اسکین مکمل ہو چکے ہیں۔ لامحدود اسکیننگ کے لیے Pro فعال کریں۔",
    paywallReasonWhatsapp: "1-ٹیپ واٹس ایپ رسید اور ادھار یاد دہانی SnapProfit Pro فیچر ہے۔",
    paywallReasonCsv: "مکمل CSV اور منافع رپورٹ ایکسپورٹ SnapProfit Pro میں شامل ہے۔",
    paywallReasonDateRange: "اس مہینے اور مکمل ریکارڈ کے فلٹرز SnapProfit Pro میں شامل ہیں۔",
    paywallReasonFixedBills: "ماہانہ مقررہ بلز کا فیچر SnapProfit Pro میں شامل ہے۔",
    periodEntries: {
      today: "آج کے اندراجات",
      week: "اس ہفتے کے اندراجات",
      month: "اس مہینے کے اندراجات",
      all: "تمام اندراجات",
    },
    noTodayTitle: "اس مدت میں کوئی اندراج نہیں",
    noTodayBody: "منافع دیکھنے کے لیے بولیں، رسید اسکین کریں یا ادھار اندراج شامل کریں۔",
    deleteEntry: "اندراج حذف کریں",
    editEntry: "ترمیم کریں",
    whatsappShare: "واٹس ایپ پر رسید بھیجیں",
    whatsappSummary: "واٹس ایپ پر رپورٹ شیئر کریں",
    whatsappReminder: "واٹس ایپ یاد دہانی بھیجیں",
    navHome: "ہوم",
    navParties: "کھاتہ",
    navAnalytics: "تجزیہ",
    navHistory: "ریکارڈ",
    partiesTitle: "پارٹیاں اور کھاتہ",
    partiesSubtitle: "گاہکوں اور سپلائرز کے حساب اور باقی رقم",
    partiesSearchPlaceholder: "گاہک یا سپلائر تلاش کریں...",
    filterReceivable: "وصول طلب",
    filterPayable: "واجب الادا",
    noPartiesTitle: "ابھی کوئی کھاتہ موجود نہیں",
    noPartiesBody: "آواز، رسید اسکین یا دستی اندراج کے ذریعے پارٹی کا نام لکھیں۔",
    backToParties: "واپس کھاتہ لسٹ",
    totalBusiness: "کل کاروبار",
    totalPaid: "وصول شدہ",
    remainingDue: "باقی لینا ہے",
    remainingPayable: "باقی دینا ہے",
    recordPayment: "جزوی ادائیگی درج کریں",
    paymentAmountPlaceholder: "وصول رقم لکھیں",
    applyPayment: "درج کریں",
    markAllPaid: "سب وصول ہوگیا",
    customerPhone: "واٹس ایپ نمبر",
    savePhone: "محفوظ",
    partyLedgerTitle: "کھاتہ تفصیل",
    analyticsTitle: "منافع کا تجزیہ",
    analyticsSubtitle: "منافع کا رجحان، کیٹیگری اور ماہانہ مقررہ بل",
    profitTrendTitle: {
      today: "7 دن کا خالص منافع",
      week: "7 دن کا خالص منافع",
      month: "30 دن کا خالص منافع",
      all: "14 دن کا خالص منافع",
    },
    categoryBreakdown: "کیٹیگری کی تفصیل",
    expenseSplit: "اخراجات",
    incomeSplit: "آمدنی",
    noChartData: "گراف دیکھنے کے لیے آمدنی یا اخراجات درج کریں۔",
    noCategoryData: "اس مدت کے لیے کوئی اندراج موجود نہیں۔",
    totalPeriodIncome: "آمدنی",
    totalPeriodExpense: "اخراجات",
    totalPeriodNet: "خالص منافع",
    smartInsightLabel: "ذہین تجزیہ",
    fixedBillsTitle: "ماہانہ مقررہ بل",
    fixedBillsSubtitle: "دکان کرایہ، انٹرنیٹ یا تنخواہ ایک ٹیپ سے درج کریں",
    addBill: "بل محفوظ کریں",
    billNamePlaceholder: "بل کا نام (مثلاً دکان کا کرایہ)",
    billAmountPlaceholder: "رقم",
    logThisMonth: "ابھی درج کریں",
    loggedMonthBadge: "اس ماہ درج ہوگیا",
    noFixedBills: "کوئی مقررہ بل محفوظ نہیں۔",
    deleteBill: "بل حذف کریں",
    quickBillPresets: ["دکان کا کرایہ", "انٹرنیٹ", "عملے کی تنخواہ", "بجلی بل"],
    historyTitle: "تمام لین دین",
    historySubtitle: "تلاش کریں، ترمیم کریں اور CSV ڈاؤن لوڈ کریں",
    searchPlaceholder: "نام، پارٹی، کیٹیگری یا رقم تلاش کریں...",
    all: "سب",
    exportCsv: "CSV ڈاؤن لوڈ",
    noHistoryTitle: "آپ کا ریکارڈ خالی ہے",
    noHistoryBody: "ہر رسید اسکین، آواز اور ادھار اندراج یہاں محفوظ ہوگا۔",
    noFilterMatches: "آپ کے فلٹر کے مطابق کوئی ریکارڈ نہیں ملا۔",
    settingsTitle: "ترتیبات",
    languageLabel: "زبان اور آواز",
    currencyLabel: "بنیادی کرنسی",
    voiceFeedbackLabel: "آواز سے تصدیق",
    voiceFeedbackOn: "آن",
    voiceFeedbackOff: "خاموش",
    planLabel: "سبسکرپشن پلان",
    freePlanDesc: (used, limit) => `مفت پلان · ${limit} میں سے ${used} AI اسکین استعمال ہوئے`,
    proPlanDesc: "SnapProfit Pro · لامحدود AI اسکین اور وائس اندراجات",
    manageUpgrade: "Pro حاصل کریں",
    clearDataLabel: "مقامی ڈیٹا",
    clearDataBtn: "تمام ریکارڈ صاف کریں",
    clearConfirmText: "اس سے اس ڈیوائس پر محفوظ تمام اندراجات حذف ہو جائیں گے۔",
    confirmClear: "سب حذف کریں",
    cancel: "منسوخ کریں",
    save: "محفوظ کریں",
    txModalAddTitle: "نیا اندراج شامل کریں",
    txModalEditTitle: "اندراج میں ترمیم کریں",
    txTypeLabel: "قسم",
    txTitleLabel: "تفصیل / آئٹم",
    txTitlePlaceholder: "مثلاً علی ٹریڈرز کو 5 بیگ فروخت",
    txAmountLabel: "رقم",
    txCategoryLabel: "کیٹیگری",
    txStatusLabel: "ادائیگی کی حیثیت",
    statusPaidOption: "ادا شدہ (کیش/بینک)",
    statusPendingOption: "باقی (ادھار)",
    txPartyNameLabel: "گاہک / سپلائر کا نام (اختیاری)",
    txPartyNamePlaceholder: "مثلاً علی ٹریڈرز",
    txPartyPhoneLabel: "فون / واٹس ایپ نمبر (اختیاری)",
    txPartyPhonePlaceholder: "مثلاً +92 300 1234567",
    txFormErrorAmount: "براہ کرم درست رقم درج کریں۔",
    txFormErrorTitle: "براہ کرم تفصیل درج کریں۔",
    paywallTitle: "SnapProfit Pro میں اپ گریڈ کریں",
    paywallSubtitle: "لامحدود AI اسکین، واٹس ایپ رسیدیں، CSV ایکسپورٹ، مکمل ڈیٹ فلٹرز اور مقررہ بلز حاصل کریں۔",
    paywallPrice: "$4.99/ماہ · 1,000 روپے/ماہ",
    paywallBenefits: [
      "لامحدود AI رسید اسکین اور اردو/انگریزی وائس اندراج",
      "1-ٹیپ واٹس ایپ رسید اور ادھار یاد دہانی",
      "اس مہینے اور مکمل فلٹرز + مکمل CSV ایکسپورٹ",
      "ماہانہ مقررہ بلز ایک ٹیپ میں درج کریں",
    ],
    subscribeNow: "کارڈ سے ادائیگی ($4.99/ماہ)",
    payTabGlobal: "گلوبل کارڈ / Apple Pay",
    payTabLocal: "پاکستان لوکل (1,000 روپے)",
    payWithCardBtn: "کارڈ سے ادائیگی ($4.99/ماہ)",
    payCardNote: "محفوظ ویزا، ماسٹر کارڈ اور Apple Pay۔ ای میل پر فوری لائسنس کی حاصل کریں۔",
    payLocalIntro: "Easypaisa یا JazzCash پر 1,000 روپے بھیجیں اور لائسنس کی حاصل کرنے کے لیے اسکرین شاٹ واٹس ایپ کریں۔",
    accountTitleLabel: "اکاؤنٹ نام",
    copyNumber: "نمبر کاپی کریں",
    copiedLabel: "کاپی ہوگیا!",
    sendScreenshotWhatsapp: "واٹس ایپ پر اسکرین شاٹ بھیجیں",
    haveLicenseKey: "Pro فعال کرنے کے لیے لائسنس کی درج کریں",
    licensePlaceholder: "لائسنس کی لکھیں",
    activateKey: "فعال کریں",
    activating: "تصدیق جاری ہے...",
    micUnavailable: "اس براؤزر میں وائس شناخت دستیاب نہیں۔ نیچے باکس میں لکھ کر اندراج شامل کریں۔",
    micDenied: "مائیکروفون کی اجازت محدود ہے۔ نیچے باکس میں لکھ کر اندراج شامل کریں۔",
    emptyInputError: "براہ کرم کم از کم ایک لین دین بولیں یا لکھیں۔",
    receiptPreviewLabel: "رسید اسکین ہو رہی ہے",
    cancelScan: "بند کریں",
    aiPoweredNote: "رسید اسکیننگ اور آواز کا تجزیہ ایپ کے سرور کنکشن کے ذریعے چلتا ہے۔",
    speakerMute: "آواز بند کریں",
    speakerUnmute: "آواز چالو کریں",
    openSettings: "ترتیبات کھولیں",
    close: "بند کریں",
    sourceVoice: "آواز",
    sourceText: "تحریر",
    sourceReceipt: "رسید",
    sourceManual: "دستی",
    sourceBill: "مقررہ بل",
    profitBadge: "منافع",
    lossBadge: "نقصان",
    evenBadge: "برابر",
    categories: {
      Sales: "فروخت",
      Supplies: "سامان",
      Food: "کھانا",
      Transport: "سفر",
      Bills: "بل",
      Other: "دیگر",
    },
  },
};
