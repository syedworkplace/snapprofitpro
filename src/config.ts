import {
  ACCOUNT_TITLE,
  DISPLAY_PHONE,
  EASYPAISA_NUMBER,
  JAZZCASH_NUMBER,
  OWNER_NAME,
  SUPPORT_EMAIL,
  WHATSAPP_NUMBER,
} from "./config/ownerConfig.js";

export {
  ACCOUNT_TITLE,
  DISPLAY_PHONE,
  EASYPAISA_NUMBER,
  JAZZCASH_NUMBER,
  OWNER_NAME,
  SUPPORT_EMAIL,
  WHATSAPP_NUMBER,
};

/**
 * Configurable checkout link for SnapProfit Pro ($4.99/mo · PKR 1,000/mo).
 * Replace with your live Lemon Squeezy or Paddle checkout URL.
 */
export const CHECKOUT_URL = "https://www.lemonsqueezy.com/";

/**
 * Official WhatsApp number (digits only, no '+') for feedback, support,
 * and Easypaisa/JazzCash payment screenshots.
 */
export const FEEDBACK_WHATSAPP_NUMBER = WHATSAPP_NUMBER;
export const PAYMENT_WHATSAPP_NUMBER = WHATSAPP_NUMBER;

export const FREE_LIMIT = 50;
export const FREE_SCAN_LIMIT = FREE_LIMIT;

export const PRO_PRICE_LABEL = "$4.99/mo · PKR 1,000/mo";

export const STORAGE_KEY = "snapprofit_state_v1";

export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
