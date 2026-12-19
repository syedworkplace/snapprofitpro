import {
  DISPLAY_PHONE,
  OWNER_NAME,
  PRO_PRICE_LABEL,
  SUPPORT_EMAIL,
} from "../config";
import type { Language } from "./finance";

export type LegalDocType = "privacy" | "terms" | "refund";

export interface LegalSection {
  heading: string;
  body: string;
}

export interface LegalDocContent {
  title: string;
  updatedAt: string;
  summary: string;
  sections: LegalSection[];
}

export const LEGAL_LABELS: Record<
  Language,
  {
    privacy: string;
    terms: string;
    refund: string;
    tabPrivacy: string;
    tabTerms: string;
    tabRefund: string;
    sectionHeading: string;
    close: string;
    contactEmailLabel: string;
    contactWhatsAppLabel: string;
    footerCopyright: string;
  }
> = {
  en: {
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    refund: "Refund & Support Policy",
    tabPrivacy: "Privacy",
    tabTerms: "Terms",
    tabRefund: "Refund & Support",
    sectionHeading: "Legal & Support",
    close: "Close",
    contactEmailLabel: "Email Support",
    contactWhatsAppLabel: "WhatsApp Support",
    footerCopyright: `© SnapProfit · ${OWNER_NAME}`,
  },
  ur: {
    privacy: "پرائیویسی پالیسی",
    terms: "شرائط و ضوابط",
    refund: "ریفنڈ اور سپورٹ پالیسی",
    tabPrivacy: "پرائیویسی",
    tabTerms: "شرائط",
    tabRefund: "ریفنڈ و سپورٹ",
    sectionHeading: "قانونی معلومات اور سپورٹ",
    close: "بند کریں",
    contactEmailLabel: "ای میل سپورٹ",
    contactWhatsAppLabel: "واٹس ایپ سپورٹ",
    footerCopyright: `© SnapProfit · ${OWNER_NAME}`,
  },
};

export const LEGAL_DOCS: Record<Language, Record<LegalDocType, LegalDocContent>> = {
  en: {
    privacy: {
      title: "Privacy Policy",
      updatedAt: "Last updated: December 2026",
      summary:
        "SnapProfit is built around device-local storage, secure server-side AI processing, and zero selling of your financial or personal data.",
      sections: [
        {
          heading: "1. Local Device Storage",
          body: "Your transactions, Khata/party ledgers, pending Udhar entries, currency preference, language preference, and recurring bills are stored directly inside your browser's local storage on this device. SnapProfit does not upload your full ledger database to third-party marketing platforms.",
        },
        {
          heading: "2. Secure AI Receipt & Voice Processing",
          body: "When you scan a receipt photo or submit a voice/text entry, only that single request is sent over encrypted HTTPS to SnapProfit's secure server proxy. Our server forwards the request to Google Gemini API using a protected server-side key that is never exposed in browser code. Oversized payloads above 4 MB are rejected automatically.",
        },
        {
          heading: "3. Zero Data Selling & No Ad Tracking",
          body: "We never sell, rent, trade, or broker your business records, customer phone numbers, receipt images, or transaction histories to advertisers or data brokers.",
        },
        {
          heading: "4. License Verification",
          body: "When you activate SnapProfit Pro, your license key is sent solely to our secure server function for verification with Lemon Squeezy. Keys are never stored in plain client-side lists.",
        },
        {
          heading: "5. Your Control Over Data & Contact",
          body: `You can export your ledger via CSV (Pro) or permanently wipe every saved transaction from this device at any time using Settings → Clear All Entries. Privacy questions? Contact owner/developer ${OWNER_NAME} at ${SUPPORT_EMAIL} or ${DISPLAY_PHONE}.`,
        },
      ],
    },
    terms: {
      title: "Terms of Service",
      updatedAt: "Last updated: December 2026",
      summary: `SnapProfit is developed and operated by ${OWNER_NAME}. By using the app, you agree to these terms covering AI-assisted bookkeeping, subscriptions, and acceptable use.`,
      sections: [
        {
          heading: "1. Accounting Aid — Not Formal Financial or Tax Advice",
          body: "SnapProfit is a daily bookkeeping and profit-tracking aid designed for shopkeepers, freelancers, and everyday users. It does NOT provide formal accounting, legal, auditing, or tax advice. Always review AI-extracted entries and consult a qualified accountant for official tax filings or financial decisions.",
        },
        {
          heading: "2. AI Accuracy Responsibility",
          body: "Receipt scanning and English/Urdu voice extraction rely on automated AI models and may occasionally misread handwritten figures, lighting artifacts, or shorthand amounts. You remain responsible for verifying saved amounts, payment statuses (Paid / Udhar), and party names.",
        },
        {
          heading: "3. Free Plan & Pro Subscription",
          body: `Free users receive up to 50 total AI receipt scans and voice entries with core profit tracking. SnapProfit Pro (${PRO_PRICE_LABEL}) unlocks unlimited AI scans, 1-Tap WhatsApp receipts & reminders, full CSV exports, This Month & All Time filters, and Fixed Monthly Recurring Bills.`,
        },
        {
          heading: "4. Acceptable Use & Anti-Abuse",
          body: "You agree not to attempt to bypass license validation, overload server endpoints, reverse-engineer private keys, or submit unlawful content through the receipt scanner or voice assistant.",
        },
        {
          heading: "5. Limitation of Liability & Owner Contact",
          body: `Because records are stored locally on your device, clearing browser storage or losing access to your device may erase saved entries. To the fullest extent permitted by law, SnapProfit is provided 'as is' without warranties of uninterrupted availability. Owner: ${OWNER_NAME} · ${SUPPORT_EMAIL} · ${DISPLAY_PHONE}.`,
        },
      ],
    },
    refund: {
      title: "Refund & Support Policy",
      updatedAt: "Last updated: December 2026",
      summary: `Clear monthly cancellation terms and direct owner support from ${OWNER_NAME} for SnapProfit Pro subscribers.`,
      sections: [
        {
          heading: "1. Monthly Subscription Cancellation",
          body: `SnapProfit Pro (${PRO_PRICE_LABEL}) is billed monthly via card checkout or manual Easypaisa/JazzCash transfer. Card subscriptions may be canceled at any time from your billing receipt email or customer portal; manual local plans simply do not renew unless you send next month's payment.`,
        },
        {
          heading: "2. Refund Requests",
          body: "If you were accidentally double-charged, experienced a technical outage preventing Pro access, or purchased by mistake without using unlimited scans, contact us within 7 days of your billing date with your order email or payment screenshot and we will review your refund promptly.",
        },
        {
          heading: "3. Direct Owner Support",
          body: `For billing help, license key activation, bug reports, or feature requests, contact ${OWNER_NAME} directly at ${SUPPORT_EMAIL} or on WhatsApp / phone at ${DISPLAY_PHONE}. We aim to respond within 24–48 business hours.`,
        },
      ],
    },
  },
  ur: {
    privacy: {
      title: "پرائیویسی پالیسی",
      updatedAt: "آخری اپ ڈیٹ: دسمبر 2026",
      summary:
        "SnapProfit مقامی ڈیوائس اسٹوریج، محفوظ سرور AI پروسیسنگ اور آپ کے ڈیٹا کی مکمل رازداری کے اصول پر بنایا گیا ہے۔",
      sections: [
        {
          heading: "1. ڈیوائس میں مقامی اسٹوریج",
          body: "آپ کے تمام لین دین، کھاتہ/پارٹی ریکارڈ، باقی ادھار، کرنسی، زبان اور مقررہ بلز آپ کے براؤزر کی مقامی اسٹوریج میں اسی ڈیوائس پر محفوظ رہتے ہیں۔ ہم آپ کا کھاتہ ڈیٹا کسی اشتہاری کمپنی کو منتقل نہیں کرتے۔",
        },
        {
          heading: "2. محفوظ AI رسید اور وائس پروسیسنگ",
          body: "جب آپ رسید کی تصویر اسکین کرتے ہیں یا آواز/تحریر کا اندراج بھیجتے ہیں تو وہ درخواست خفیہ HTTPS کے ذریعے ہمارے محفوظ سرور پراکسی پر جاتی ہے۔ Gemini API کلید صرف سرور پر محفوظ رہتی ہے اور براؤزر کوڈ میں کبھی ظاہر نہیں ہوتی۔ 4 MB سے بڑی درخواستیں خودکار مسترد کر دی جاتی ہیں۔",
        },
        {
          heading: "3. ڈیٹا فروخت نہ کرنے کی یقین دہانی",
          body: "ہم آپ کا کاروباری ریکارڈ، گاہکوں کے فون نمبرز، رسید کی تصاویر یا لین دین کی تفصیلات کبھی فروخت، کرائے یا اشتہاری اداروں سے شیئر نہیں کرتے۔",
        },
        {
          heading: "4. لائسنس کی تصدیق",
          body: "SnapProfit Pro فعال کرتے وقت آپ کی لائسنس کی صرف ہمارے محفوظ سرور فنکشن پر بھیجی جاتی ہے تاکہ Lemon Squeezy کے ذریعے اس کی درستگی کی تصدیق ہو سکے۔",
        },
        {
          heading: "5. ڈیٹا پر آپ کا اختیار اور رابطہ",
          body: `آپ جب چاہیں Settings → Clear All Entries کے ذریعے اس ڈیوائس پر محفوظ تمام ریکارڈ مستقل طور پر حذف کر سکتے ہیں۔ پرائیویسی سوالات کے لیے مالک/ڈویلپر ${OWNER_NAME} سے ${SUPPORT_EMAIL} یا ${DISPLAY_PHONE} پر رابطہ کریں۔`,
        },
      ],
    },
    terms: {
      title: "شرائط و ضوابط",
      updatedAt: "آخری اپ ڈیٹ: دسمبر 2026",
      summary: `SnapProfit کو ${OWNER_NAME} تیار اور آپریٹ کرتے ہیں۔ ایپ استعمال کر کے آپ AI معاون کھاتہ داری، سبسکرپشن اور ذمہ دارانہ استعمال کی ان شرائط سے اتفاق کرتے ہیں۔`,
      sections: [
        {
          heading: "1. اکاؤنٹنگ میں معاونت — باقاعدہ مالی یا ٹیکس مشورہ نہیں",
          body: "SnapProfit دکانداروں، فری لانسرز اور عام صارفین کے لیے روزانہ کے حساب کتاب اور منافع کے ریکارڈ کی معاون ایپ ہے۔ یہ باقاعدہ مالی، قانونی، آڈٹ یا ٹیکس مشورہ فراہم نہیں کرتی۔ سرکاری ٹیکس یا بڑے مالی فیصلوں کے لیے مستند اکاؤنٹنٹ سے مشورہ کریں۔",
        },
        {
          heading: "2. AI درستگی کی جانچ",
          body: "رسید اسکیننگ اور اردو/انگریزی وائس اندراج خودکار AI پر مبنی ہیں اور کبھی کبھار دھندلی تحریر یا رقم پڑھنے میں غلطی کر سکتے ہیں۔ محفوظ شدہ رقم، ادائیگی کی حیثیت (ادا شدہ / ادھار) اور پارٹی کے نام کی تصدیق صارف کی ذمہ داری ہے۔",
        },
        {
          heading: "3. مفت پلان اور Pro سبسکرپشن",
          body: `مفت صارفین کو بنیادی منافع ٹریکنگ کے ساتھ 50 مفت AI اسکین اور وائس اندراج ملتے ہیں۔ SnapProfit Pro (${PRO_PRICE_LABEL}) لامحدود AI اسکین، واٹس ایپ رسید و یاد دہانی، CSV ایکسپورٹ، مکمل ڈیٹ فلٹرز اور ماہانہ مقررہ بلز فراہم کرتا ہے۔`,
        },
        {
          heading: "4. مناسب استعمال",
          body: "صارفین کو لائسنس ویریفکیشن بائی پاس کرنے، سرور پر غیر معمولی بوجھ ڈالنے یا غیر قانونی مواد اپ لوڈ کرنے کی اجازت نہیں ہے۔",
        },
        {
          heading: "5. ذمہ داری کی حد اور مالک کا رابطہ",
          body: `چونکہ ڈیٹا آپ کے براؤزر میں محفوظ ہوتا ہے، براؤزر اسٹوریج صاف کرنے یا ڈیوائس گم ہونے پر ریکارڈ ضائع ہو سکتا ہے۔ قانونی حد تک یہ ایپ 'جیسی ہے' کی بنیاد پر فراہم کی جاتی ہے۔ مالک: ${OWNER_NAME} · ${SUPPORT_EMAIL} · ${DISPLAY_PHONE}۔`,
        },
      ],
    },
    refund: {
      title: "ریفنڈ اور سپورٹ پالیسی",
      updatedAt: "آخری اپ ڈیٹ: دسمبر 2026",
      summary: `SnapProfit Pro سبسکرپشن منسوخ کرنے، ریفنڈ اور ${OWNER_NAME} سے براہِ راست سپورٹ کی واضح تفصیلات۔`,
      sections: [
        {
          heading: "1. ماہانہ سبسکرپشن منسوخ کرنا",
          body: `SnapProfit Pro (${PRO_PRICE_LABEL}) ماہانہ بلنگ پلان ہے جسے آپ کسی بھی وقت کارڈ پورٹل سے منسوخ کر سکتے ہیں۔ Easypaisa/JazzCash کے دستی ماہانہ پلان کی خودکار تجدید نہیں ہوتی۔`,
        },
        {
          heading: "2. ریفنڈ کی درخواست",
          body: "اگر غلطی سے دو بار ادائیگی کٹ گئی ہو، تکنیکی مسئلے کی وجہ سے Pro کام نہ کر رہا ہو یا آپ نے غلطی سے خریداری کر لی ہو تو بلنگ کی تاریخ سے 7 دن کے اندر اپنی آرڈر ای میل یا ادائیگی اسکرین شاٹ کے ساتھ ہم سے رابطہ کریں۔",
        },
        {
          heading: "3. براہِ راست مالک کی سپورٹ",
          body: `بلنگ، لائسنس کی فعال کرنے، تکنیکی خرابی یا نئے فیچر کی درخواست کے لیے ${OWNER_NAME} سے ${SUPPORT_EMAIL} پر ای میل یا واٹس ایپ / فون (${DISPLAY_PHONE}) پر رابطہ کریں۔ ہم 24 سے 48 گھنٹوں میں جواب دینے کی کوشش کرتے ہیں۔`,
        },
      ],
    },
  },
};
