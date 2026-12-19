const MAX_PAYLOAD_BYTES = 4 * 1024 * 1024; // 4 MB strict limit
const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const ALLOWED_CATEGORIES = [
  "Sales",
  "Supplies",
  "Food",
  "Transport",
  "Bills",
  "Other",
];
const ALLOWED_CURRENCIES = ["PKR", "USD", "AED", "EUR"];
const ALLOWED_LANGUAGES = ["en", "ur"];
const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

const BASE_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

function respond(statusCode, payload) {
  return {
    statusCode,
    headers: BASE_HEADERS,
    body: JSON.stringify(payload),
  };
}

function sanitizeExtractedItems(raw) {
  if (!Array.isArray(raw)) return [];
  const results = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const type =
      item.type === "income"
        ? "income"
        : item.type === "expense"
        ? "expense"
        : null;
    const amountNum = Number(item.amount);
    const title =
      typeof item.title === "string" ? item.title.trim().slice(0, 120) : "";
    const category =
      typeof item.category === "string" &&
      ALLOWED_CATEGORIES.includes(item.category)
        ? item.category
        : "Other";
    const status = item.status === "pending" ? "pending" : "paid";
    const partyName =
      typeof item.partyName === "string"
        ? item.partyName.trim().slice(0, 80)
        : "";
    const partyPhone =
      typeof item.partyPhone === "string"
        ? item.partyPhone.replace(/[^\d+\-\s()]/g, "").trim().slice(0, 24)
        : "";

    if (
      !type ||
      !Number.isFinite(amountNum) ||
      amountNum <= 0 ||
      amountNum > 1_000_000_000
    ) {
      continue;
    }

    results.push({
      type,
      amount: Math.round(amountNum * 100) / 100,
      title: title || (type === "income" ? "Income entry" : "Expense entry"),
      category,
      status,
      ...(partyName ? { partyName } : {}),
      ...(partyPhone ? { partyPhone } : {}),
    });
  }
  return results.slice(0, 25);
}

function parseJsonResponse(text) {
  if (typeof text !== "string" || !text.trim()) return null;
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : null;
  } catch {
    return null;
  }
}

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return respond(405, { error: "Method not allowed. Use POST." });
  }

  const rawBody =
    typeof event.body === "string"
      ? event.isBase64Encoded
        ? Buffer.from(event.body, "base64").toString("utf8")
        : event.body
      : "";

  if (!rawBody || !rawBody.trim()) {
    return respond(400, { error: "Request body cannot be empty." });
  }

  const payloadBytes = Buffer.byteLength(rawBody, "utf8");
  if (payloadBytes > MAX_PAYLOAD_BYTES) {
    return respond(413, {
      error: "Payload exceeds the 4 MB maximum upload limit.",
    });
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return respond(503, {
      error: "AI service is not configured on the server.",
    });
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return respond(400, { error: "Invalid JSON payload." });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return respond(400, { error: "Invalid request structure." });
  }

  const mode =
    body.mode === "receipt" || Boolean(body.imageBase64) ? "receipt" : "text";
  const currency = ALLOWED_CURRENCIES.includes(body.currency)
    ? body.currency
    : "PKR";
  const language = ALLOWED_LANGUAGES.includes(body.language)
    ? body.language
    : "en";

  let geminiBody;

  if (mode === "text") {
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text) {
      return respond(400, {
        error: "Please speak or enter at least one transaction.",
      });
    }
    if (text.length > 2000) {
      return respond(400, {
        error: "Entry text must be under 2,000 characters.",
      });
    }

    geminiBody = {
      systemInstruction: {
        parts: [
          {
            text:
              "You are SnapProfit's financial transaction extractor for shopkeepers, freelancers, and everyday users. " +
              "Extract EVERY income and expense transaction mentioned (English, Urdu, or Roman Urdu). " +
              "Support shorthand like '5k' = 5000, '1.5k' = 1500, '2 lac' = 200000. " +
              "Set status='pending' for credit, udhar, unpaid, pending, baqi, on account, ادھار, باقی; otherwise status='paid'. " +
              "Extract partyName if a customer/supplier name is mentioned and partyPhone if present. " +
              `Write concise titles in ${
                language === "ur"
                  ? "Urdu script (keep brand/party names readable)"
                  : "clear English"
              }. ` +
              "Allowed categories only: Sales, Supplies, Food, Transport, Bills, Other. " +
              "If no monetary transaction is present, return an empty transactions array.",
          },
        ],
      },
      contents: [
        {
          role: "user",
          parts: [
            { text: `Currency context: ${currency}\nUser entry:\n${text}` },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            transactions: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  type: { type: "STRING", enum: ["income", "expense"] },
                  amount: { type: "NUMBER" },
                  title: { type: "STRING" },
                  category: { type: "STRING", enum: ALLOWED_CATEGORIES },
                  status: { type: "STRING", enum: ["paid", "pending"] },
                  partyName: { type: "STRING" },
                  partyPhone: { type: "STRING" },
                },
                required: ["type", "amount", "title", "category", "status"],
              },
            },
          },
          required: ["transactions"],
        },
      },
    };
  } else {
    const rawBase64 =
      typeof body.imageBase64 === "string" ? body.imageBase64.trim() : "";
    const mimeType =
      typeof body.mimeType === "string"
        ? body.mimeType.trim().toLowerCase()
        : "image/jpeg";

    if (!rawBase64) {
      return respond(400, { error: "No receipt image provided." });
    }
    if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
      return respond(400, {
        error: "Unsupported image format. Please upload JPEG, PNG, or WebP.",
      });
    }

    const base64Data = rawBase64.includes(",")
      ? rawBase64.split(",").pop() || ""
      : rawBase64;
    if (base64Data.length < 100 || base64Data.length > MAX_PAYLOAD_BYTES) {
      return respond(400, {
        error: "Receipt image size is invalid or exceeds the 4 MB limit.",
      });
    }

    geminiBody = {
      systemInstruction: {
        parts: [
          {
            text:
              "You are SnapProfit's receipt scanner. Read the receipt, bill, invoice, or payment screenshot carefully. " +
              "Extract ONE primary transaction representing the grand total. " +
              "Set type='expense' for purchase receipts, utility bills, fuel, food, and supplier invoices; " +
              "set type='income' for customer payment confirmations or sales receipts issued to buyers. " +
              "Set status='pending' if explicitly unpaid, credit, due, udhar, balance due, or ادھار/باقی; otherwise 'paid'. " +
              "Extract partyName and partyPhone if visible. " +
              "Allowed categories: Sales, Supplies, Food, Transport, Bills, Other. " +
              `Write concise merchant/item title in ${
                language === "ur"
                  ? "Urdu (keeping store names readable)"
                  : "English"
              }. ` +
              "If unreadable or no financial amount is visible, set found=false and amount=0.",
          },
        ],
      },
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType, data: base64Data } },
            {
              text: `Extract the total amount, type, status, merchant/title, partyName, partyPhone, and category. Default currency context: ${currency}.`,
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            found: { type: "BOOLEAN" },
            type: { type: "STRING", enum: ["income", "expense"] },
            amount: { type: "NUMBER" },
            title: { type: "STRING" },
            category: { type: "STRING", enum: ALLOWED_CATEGORIES },
            status: { type: "STRING", enum: ["paid", "pending"] },
            partyName: { type: "STRING" },
            partyPhone: { type: "STRING" },
            merchant: { type: "STRING" },
          },
          required: ["found", "type", "amount", "title", "category", "status"],
        },
      },
    };
  }

  try {
    const upstream = await fetch(GEMINI_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(geminiBody),
    });

    if (!upstream.ok) {
      if (upstream.status === 429) {
        return respond(429, {
          error: "AI request limit reached. Please wait a moment and try again.",
        });
      }
      if (upstream.status === 503) {
        return respond(503, {
          error: "AI service is temporarily busy. Please try again shortly.",
        });
      }
      if (upstream.status === 401 || upstream.status === 403) {
        return respond(502, {
          error: "AI service authentication failed on the server.",
        });
      }
      return respond(502, {
        error: "Could not process request with AI right now.",
      });
    }

    const data = await upstream.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = parseJsonResponse(rawText);

    if (mode === "text") {
      const transactions = sanitizeExtractedItems(parsed?.transactions);
      if (transactions.length === 0) {
        return respond(422, {
          error:
            language === "ur"
              ? "رقم یا لین دین سمجھ نہیں آیا۔ مثال: '5000 کی فروخت اور 800 کا کھانا'"
              : "No transaction amounts detected. Try: 'Sold goods for 5000 and paid 800 for tea'.",
        });
      }
      return respond(200, { transactions });
    }

    if (!parsed || parsed.found === false) {
      return respond(422, {
        error:
          language === "ur"
            ? "رسید سے واضح رقم پڑھنا ممکن نہیں ہوا۔ براہ کرم صاف تصویر اپ لوڈ کریں۔"
            : "Could not read a clear total from this receipt photo.",
      });
    }

    const sanitized = sanitizeExtractedItems([parsed]);
    if (sanitized.length === 0) {
      return respond(422, {
        error:
          language === "ur"
            ? "رسید پر درست رقم نہیں ملی۔"
            : "No valid monetary total was detected on this receipt.",
      });
    }

    return respond(200, {
      transaction: sanitized[0],
      merchant:
        typeof parsed.merchant === "string"
          ? parsed.merchant.trim().slice(0, 80)
          : "",
    });
  } catch {
    return respond(500, {
      error: "Unexpected server error while analyzing your entry.",
    });
  }
}
