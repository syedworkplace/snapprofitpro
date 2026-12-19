import crypto from "node:crypto";

const LEMON_SQUEEZY_VALIDATE_URL =
  "https://api.lemonsqueezy.com/v1/licenses/validate";
const MAX_PAYLOAD_BYTES = 8 * 1024; // 8 KB max for license requests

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

function timingSafeCompare(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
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
    return respond(400, { error: "License key request cannot be empty." });
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_PAYLOAD_BYTES) {
    return respond(413, { error: "Request payload too large." });
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return respond(400, { error: "Invalid JSON payload." });
  }

  const licenseKey =
    typeof body?.licenseKey === "string" ? body.licenseKey.trim() : "";
  const instanceId =
    typeof body?.instanceId === "string" ? body.instanceId.trim() : "";

  if (!licenseKey || licenseKey.length < 6 || licenseKey.length > 128) {
    return respond(400, { error: "Please enter a valid Pro license key." });
  }

  const lemonApiKey = (process.env.LEMONSQUEEZY_API_KEY || "").trim();
  const requiredStoreId = (process.env.LEMONSQUEEZY_STORE_ID || "").trim();

  if (lemonApiKey && lemonApiKey !== "MY_LEMONSQUEEZY_API_KEY") {
    try {
      const formParams = new URLSearchParams();
      formParams.set("license_key", licenseKey);
      if (instanceId) {
        formParams.set("instance_id", instanceId);
      }

      const upstream = await fetch(LEMON_SQUEEZY_VALIDATE_URL, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${lemonApiKey}`,
        },
        body: formParams.toString(),
      });

      const data = await upstream.json().catch(() => null);
      if (!upstream.ok || !data || data.valid !== true) {
        return respond(403, {
          valid: false,
          error:
            "This license key is invalid, expired, or disabled. Please check your purchase confirmation email.",
        });
      }

      const status = data?.license_key?.status;
      if (status === "disabled" || status === "expired") {
        return respond(403, {
          valid: false,
          error: `This license key is currently ${status}.`,
        });
      }

      if (
        requiredStoreId &&
        String(data?.meta?.store_id ?? "") !== requiredStoreId
      ) {
        return respond(403, {
          valid: false,
          error: "This license key does not belong to SnapProfit Pro.",
        });
      }

      return respond(200, {
        valid: true,
        plan: "pro",
        status: status || "active",
      });
    } catch {
      return respond(502, {
        valid: false,
        error: "Could not reach the license verification service. Please try again.",
      });
    }
  }

  // Optional fallback for self-managed server-side keys when Lemon Squeezy is not yet configured
  const configuredKeys = (process.env.PRO_LICENSE_KEYS || "")
    .split(",")
    .map((k) => k.trim().toUpperCase())
    .filter((k) => k.length > 0);

  if (configuredKeys.length === 0) {
    return respond(503, {
      valid: false,
      error:
        "License verification is not yet configured on the server. Set LEMONSQUEEZY_API_KEY in your environment.",
    });
  }

  const submittedUpper = licenseKey.toUpperCase();
  const matched = configuredKeys.some((k) => timingSafeCompare(submittedUpper, k));
  if (!matched) {
    return respond(403, {
      valid: false,
      error:
        "This license key was not recognized. Please check your purchase confirmation email.",
    });
  }

  return respond(200, { valid: true, plan: "pro", status: "active" });
}
