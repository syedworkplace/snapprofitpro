import "dotenv/config";
import crypto from "crypto";
import express, { type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const MAX_ANALYZE_BYTES = 4 * 1024 * 1024; // 4 MB strict limit
const LEMON_SQUEEZY_VALIDATE_URL =
  "https://api.lemonsqueezy.com/v1/licenses/validate";

const ALLOWED_CATEGORIES = [
  "Sales",
  "Supplies",
  "Food",
  "Transport",
  "Bills",
  "Other",
] as const;

const ALLOWED_CURRENCIES = ["PKR", "USD", "AED", "EUR"] as const;
const ALLOWED_LANGUAGES = ["en", "ur"] as const;
const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

type Category = (typeof ALLOWED_CATEGORIES)[number];

interface ExtractedItem {
  type: "income" | "expense";
  amount: number;
  title: string;
  category: Category;
  status: "paid" | "pending";
  partyName?: string;
  partyPhone?: string;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function sanitizeExtractedItems(raw: unknown): ExtractedItem[] {
  if (!Array.isArray(raw)) return [];
  const results: ExtractedItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const type = rec.type === "income" ? "income" : rec.type === "expense" ? "expense" : null;
    const amountNum = Number(rec.amount);
    const title = typeof rec.title === "string" ? rec.title.trim().slice(0, 120) : "";
    const cat = typeof rec.category === "string" && ALLOWED_CATEGORIES.includes(rec.category as Category)
      ? (rec.category as Category)
      : "Other";
    const status = rec.status === "pending" ? "pending" : "paid";
    const partyName =
      typeof rec.partyName === "string" ? rec.partyName.trim().slice(0, 80) : "";
    const partyPhone =
      typeof rec.partyPhone === "string"
        ? rec.partyPhone.replace(/[^\d+\-\s()]/g, "").trim().slice(0, 24)
        : "";

    if (!type || !Number.isFinite(amountNum) || amountNum <= 0 || amountNum > 1_000_000_000) {
      continue;
    }

    results.push({
      type,
      amount: Math.round(amountNum * 100) / 100,
      title: title || (type === "income" ? "Income entry" : "Expense entry"),
      category: cat,
      status,
      ...(partyName ? { partyName } : {}),
      ...(partyPhone ? { partyPhone } : {}),
    });
  }
  return results.slice(0, 25);
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes("api_key_invalid") || lower.includes("permission_denied") || lower.includes("403")) {
    return {
      status: 502,
      message: "Gemini API key is invalid or unauthorized. Please verify it in Settings > Secrets.",
    };
  }
  if (lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return {
      status: 429,
      message: "AI request limit reached. Please wait a moment and try again, or check billing in Settings > Secrets.",
    };
  }
  if (lower.includes("not_found") || lower.includes("404")) {
    return {
      status: 502,
      message: "The configured AI model could not be reached. Please try again shortly.",
    };
  }
  if (lower.includes("503") || lower.includes("service_unavailable") || lower.includes("high demand")) {
    return {
      status: 503,
      message: "AI service is temporarily busy. Please try again in a few seconds.",
    };
  }
  return {
    status: 500,
    message: "Could not process request with AI right now. Please try again.",
  };
}

function parseJsonResponse(text: string | undefined): Record<string, unknown> | null {
  if (!text) return null;
  const trimmed = text.trim();
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    const parsed: unknown = JSON.parse(withoutFences);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "4mb" }));

// Handle oversized JSON payloads (413) and malformed JSON (400) cleanly
app.use(
  (
    err: { type?: string; status?: number } | null,
    _req: Request,
    res: Response,
    next: express.NextFunction
  ) => {
    if (err && (err.type === "entity.too.large" || err.status === 413)) {
      res.status(413).json({
        error: "Payload exceeds the 4 MB maximum upload limit.",
      });
      return;
    }
    if (err && err.type === "entity.parse.failed") {
      res.status(400).json({ error: "Invalid JSON payload." });
      return;
    }
    next();
  }
);

// Basic security headers on API & function routes
app.use(["/api", "/.netlify/functions"], (_req: Request, res: Response, next: express.NextFunction) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});

// Health check (reports boolean readiness without exposing secrets)
app.get("/api/health", (_req: Request, res: Response) => {
  const aiReady = Boolean(
    process.env.GEMINI_API_KEY?.trim() &&
      process.env.GEMINI_API_KEY.trim() !== "MY_GEMINI_API_KEY"
  );
  const licenseReady = Boolean(
    (process.env.LEMONSQUEEZY_API_KEY?.trim() &&
      process.env.LEMONSQUEEZY_API_KEY.trim() !== "MY_LEMONSQUEEZY_API_KEY") ||
      process.env.PRO_LICENSE_KEYS?.trim()
  );
  res.json({ ok: true, aiReady, licenseReady });
});

// Parse spoken or typed natural-language transactions (English or Urdu)
async function handleParseText(req: Request, res: Response): Promise<void> {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: "AI service is not configured yet. Please check Settings > Secrets to set up GEMINI_API_KEY.",
    });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const text = typeof body.text === "string" ? body.text.trim() : "";
  const currency = typeof body.currency === "string" && ALLOWED_CURRENCIES.includes(body.currency as (typeof ALLOWED_CURRENCIES)[number])
    ? body.currency
    : "PKR";
  const language = typeof body.language === "string" && ALLOWED_LANGUAGES.includes(body.language as (typeof ALLOWED_LANGUAGES)[number])
    ? body.language
    : "en";

  if (!text) {
    res.status(400).json({ error: "Please speak or enter at least one transaction." });
    return;
  }
  if (text.length > 2000) {
    res.status(400).json({ error: "Entry text is too long. Please keep it under 2,000 characters." });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction:
        "You are SnapProfit's financial transaction extractor for shopkeepers, freelancers, and everyday users. " +
        "Extract EVERY income and expense transaction mentioned in the user's message (supports English, Urdu, and Roman Urdu). " +
        "Common clues: sold/received/earned/profit/payment in/آمدنی/بیچا/ملا/وصول = income; " +
        "bought/paid/spent/bill/petrol/tea/rent/خرچ/خریدا/ادا/بل/کرایہ = expense. " +
        "Support shorthand like '5k' = 5000, '1.5k' = 1500, '2 lac' = 200000. " +
        "Payment status rules: set status='pending' if the entry mentions credit, udhar, unpaid, pending, baqi, on account, receivable, payable, will pay later, ادھار, باقی, ابھی پیسے نہیں ملے, or کل دے گا; otherwise set status='paid'. " +
        "Extract partyName if a customer, client, person, shop, or supplier is named (e.g., 'Ali Traders', 'Ahmed', 'علی ٹریڈرز'). " +
        "Extract partyPhone if a phone number is mentioned; otherwise leave empty string. " +
        `Write titles concisely in ${language === "ur" ? "Urdu script (keep brand/party names readable)" : "clear English"}. ` +
        "Use only the allowed categories: Sales, Supplies, Food, Transport, Bills, Other. " +
        "If no valid monetary transaction is present, return an empty transactions array.",
      input: `Currency context: ${currency}\nUser entry:\n${text}`,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            transactions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  type: { type: "string", enum: ["income", "expense"] },
                  amount: { type: "number", description: "Positive numeric amount only." },
                  title: { type: "string", description: "Short clear description of the transaction." },
                  category: {
                    type: "string",
                    enum: ["Sales", "Supplies", "Food", "Transport", "Bills", "Other"],
                  },
                  status: {
                    type: "string",
                    enum: ["paid", "pending"],
                    description: "pending for udhar/credit/unpaid, paid for cash/bank settled.",
                  },
                  partyName: {
                    type: "string",
                    description: "Customer or supplier name if mentioned, else empty string.",
                  },
                  partyPhone: {
                    type: "string",
                    description: "Phone number if mentioned, else empty string.",
                  },
                },
                required: ["type", "amount", "title", "category", "status"],
              },
            },
          },
          required: ["transactions"],
        },
      },
    });

    const parsed = parseJsonResponse(interaction.output_text);
    const transactions = sanitizeExtractedItems(parsed?.transactions);

    if (transactions.length === 0) {
      res.status(422).json({
        error:
          language === "ur"
            ? "رقم یا لین دین سمجھ نہیں آیا۔ مثال: '5000 کی فروخت اور 800 کا کھانا'"
            : "No transaction amounts detected. Try something like: 'Sold goods for 5000 and paid 800 for tea'.",
      });
      return;
    }

    res.json({ transactions });
  } catch (err) {
    console.error("Error in /api/parse-text:", err instanceof Error ? err.message : err);
    const mapped = extractGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
}

app.post("/api/parse-text", (req: Request, res: Response) => {
  void handleParseText(req, res);
});

// Scan receipt photo via Gemini multimodal Interactions API
async function handleScanReceipt(req: Request, res: Response): Promise<void> {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: "AI service is not configured yet. Please check Settings > Secrets to set up GEMINI_API_KEY.",
    });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const rawBase64 = typeof body.imageBase64 === "string" ? body.imageBase64.trim() : "";
  const mimeType = typeof body.mimeType === "string" ? body.mimeType.trim().toLowerCase() : "image/jpeg";
  const currency = typeof body.currency === "string" && ALLOWED_CURRENCIES.includes(body.currency as (typeof ALLOWED_CURRENCIES)[number])
    ? body.currency
    : "PKR";
  const language = typeof body.language === "string" && ALLOWED_LANGUAGES.includes(body.language as (typeof ALLOWED_LANGUAGES)[number])
    ? body.language
    : "en";

  if (!rawBase64) {
    res.status(400).json({ error: "No receipt image provided." });
    return;
  }
  if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
    res.status(400).json({ error: "Unsupported image format. Please upload JPEG, PNG, or WebP." });
    return;
  }

  const base64Data = rawBase64.includes(",") ? rawBase64.split(",").pop() || "" : rawBase64;
  if (base64Data.length < 100 || base64Data.length > MAX_ANALYZE_BYTES) {
    res.status(413).json({ error: "Image size is invalid or exceeds the 4 MB upload limit." });
    return;
  }

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction:
        "You are SnapProfit's receipt scanner. Read the receipt, bill, invoice, or payment screenshot carefully. " +
        "Extract ONE primary transaction representing the grand total (do not double-count subtotal + tax + line items). " +
        "Set type='expense' for purchase receipts, utility bills, fuel, food, and supplier invoices; " +
        "set type='income' for customer payment received confirmations, sales receipts issued to buyers, or bank transfer credits. " +
        "Set status='pending' if the receipt/invoice explicitly says unpaid, credit, due, udhar, balance due, or ادھار/باقی; otherwise set status='paid'. " +
        "Extract partyName if a customer/buyer/supplier name is visible (e.g., on an invoice or bill-to field), and partyPhone if visible. " +
        "Choose the best category from: Sales, Supplies, Food, Transport, Bills, Other. " +
        `Provide the concise merchant/item title in ${language === "ur" ? "Urdu (keeping store names readable)" : "English"}. ` +
        "If the image is unreadable or contains no financial amount, set amount to 0 and found=false.",
      input: [
        {
          type: "image",
          mime_type: mimeType,
          data: base64Data,
        },
        {
          type: "text",
          text: `Extract the total amount, type (income or expense), status (paid or pending), merchant/title, partyName, partyPhone, and category from this receipt. Default currency context: ${currency}.`,
        },
      ],
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            found: { type: "boolean" },
            type: { type: "string", enum: ["income", "expense"] },
            amount: { type: "number" },
            title: { type: "string" },
            category: {
              type: "string",
              enum: ["Sales", "Supplies", "Food", "Transport", "Bills", "Other"],
            },
            status: { type: "string", enum: ["paid", "pending"] },
            partyName: { type: "string" },
            partyPhone: { type: "string" },
            merchant: { type: "string" },
          },
          required: ["found", "type", "amount", "title", "category", "status"],
        },
      },
    });

    const parsed = parseJsonResponse(interaction.output_text);
    if (!parsed || parsed.found === false) {
      res.status(422).json({
        error:
          language === "ur"
            ? "رسید سے واضح رقم پڑھنا ممکن نہیں ہوا۔ براہ کرم صاف تصویر اپ لوڈ کریں۔"
            : "Could not read a clear total from this image. Please try a sharper, well-lit receipt photo.",
      });
      return;
    }

    const sanitized = sanitizeExtractedItems([parsed]);
    if (sanitized.length === 0) {
      res.status(422).json({
        error:
          language === "ur"
            ? "رسید پر درست رقم نہیں ملی۔"
            : "No valid monetary total was detected on this receipt.",
      });
      return;
    }

    res.json({
      transaction: sanitized[0],
      merchant: typeof parsed.merchant === "string" ? parsed.merchant.trim().slice(0, 80) : "",
    });
  } catch (err) {
    console.error("Error in /api/scan-receipt:", err instanceof Error ? err.message : err);
    const mapped = extractGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
}

app.post("/api/scan-receipt", (req: Request, res: Response) => {
  void handleScanReceipt(req, res);
});

// Shared helper for license verification (Lemon Squeezy API + optional server-side fallback)
async function handleVerifyLicense(req: Request, res: Response): Promise<void> {
  const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<string, unknown>;
  const submitted =
    typeof body.licenseKey === "string" ? body.licenseKey.trim() : "";
  const instanceId =
    typeof body.instanceId === "string" ? body.instanceId.trim() : "";

  if (!submitted || submitted.length < 6 || submitted.length > 128) {
    res.status(400).json({ error: "Please enter a valid Pro license key." });
    return;
  }

  const lemonApiKey = (process.env.LEMONSQUEEZY_API_KEY || "").trim();
  const requiredStoreId = (process.env.LEMONSQUEEZY_STORE_ID || "").trim();

  if (lemonApiKey && lemonApiKey !== "MY_LEMONSQUEEZY_API_KEY") {
    try {
      const formParams = new URLSearchParams();
      formParams.set("license_key", submitted);
      if (instanceId) formParams.set("instance_id", instanceId);

      const upstream = await fetch(LEMON_SQUEEZY_VALIDATE_URL, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${lemonApiKey}`,
        },
        body: formParams.toString(),
      });

      const data = (await upstream.json().catch(() => null)) as {
        valid?: boolean;
        license_key?: { status?: string };
        meta?: { store_id?: number | string };
      } | null;

      if (!upstream.ok || !data || data.valid !== true) {
        res.status(403).json({
          valid: false,
          error:
            "This license key is invalid, expired, or disabled. Please check your purchase confirmation email.",
        });
        return;
      }

      const status = data.license_key?.status;
      if (status === "disabled" || status === "expired") {
        res.status(403).json({
          valid: false,
          error: `This license key is currently ${status}.`,
        });
        return;
      }

      if (requiredStoreId && String(data.meta?.store_id ?? "") !== requiredStoreId) {
        res.status(403).json({
          valid: false,
          error: "This license key does not belong to SnapProfit Pro.",
        });
        return;
      }

      res.json({ valid: true, plan: "pro", status: status || "active" });
      return;
    } catch {
      res.status(502).json({
        valid: false,
        error: "Could not reach the license verification service. Please try again.",
      });
      return;
    }
  }

  const configuredKeys = (process.env.PRO_LICENSE_KEYS || "")
    .split(",")
    .map((k) => k.trim().toUpperCase())
    .filter((k) => k.length > 0);

  if (configuredKeys.length === 0) {
    res.status(503).json({
      valid: false,
      error:
        "License verification is not yet configured on the server. Set LEMONSQUEEZY_API_KEY in Settings > Secrets after connecting your checkout provider.",
    });
    return;
  }

  const submittedUpper = submitted.toUpperCase();
  const matched = configuredKeys.some((key) => timingSafeCompare(submittedUpper, key));
  if (!matched) {
    res.status(403).json({
      valid: false,
      error: "This license key was not recognized. Please check your purchase confirmation email.",
    });
    return;
  }

  res.json({ valid: true, plan: "pro", status: "active" });
}

// Unified Netlify-compatible serverless proxy route (local/AI Studio parity)
app.post("/.netlify/functions/analyze", async (req: Request, res: Response) => {
  const body = (req.body && typeof req.body === "object" && !Array.isArray(req.body)
    ? req.body
    : null) as Record<string, unknown> | null;

  if (!body || Object.keys(body).length === 0) {
    res.status(400).json({ error: "Request body cannot be empty." });
    return;
  }

  const bodySize = Buffer.byteLength(JSON.stringify(body), "utf8");
  if (bodySize > MAX_ANALYZE_BYTES) {
    res.status(413).json({ error: "Payload exceeds the 4 MB maximum upload limit." });
    return;
  }

  const isReceipt = body.mode === "receipt" || Boolean(body.imageBase64);
  if (isReceipt) {
    await handleScanReceipt(req, res);
  } else {
    await handleParseText(req, res);
  }
});

app.post("/.netlify/functions/verify-license", (req: Request, res: Response) => {
  void handleVerifyLicense(req, res);
});

app.post("/api/activate-license", (req: Request, res: Response) => {
  void handleVerifyLicense(req, res);
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SnapProfit server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
