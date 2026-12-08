/**
 * M-Pesa Daraja client. If MPESA_CONSUMER_KEY is empty, runs in MOCK mode â€"
 * the initiate endpoint will simulate a successful callback after 2s.
 */

export type StkPushResult =
  | { ok: true; mode: "live"; checkoutRequestId: string; merchantRequestId: string; customerMessage: string }
  | { ok: true; mode: "mock"; checkoutRequestId: string; merchantRequestId: string; customerMessage: string }
  | { ok: false; error: string };

export function isMpesaConfigured(): boolean {
  return !!(process.env.MPESA_CONSUMER_KEY && process.env.MPESA_CONSUMER_SECRET && process.env.MPESA_SHORTCODE && process.env.MPESA_PASSKEY);
}

function darajaBase(): string {
  return process.env.MPESA_ENV === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";
}

async function getAccessToken(): Promise<string | null> {
  const key = process.env.MPESA_CONSUMER_KEY!;
  const secret = process.env.MPESA_CONSUMER_SECRET!;
  const auth = Buffer.from(`${key}:${secret}`).toString("base64");
  const res = await fetch(`${darajaBase()}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` }
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json?.access_token ?? null;
}

function stkTimestamp(): string {
  // Force East Africa Time (UTC+3) to match Safaricom's clock
  const eat = new Date(Date.now() + 3 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${eat.getUTCFullYear()}${pad(eat.getUTCMonth() + 1)}${pad(eat.getUTCDate())}${pad(eat.getUTCHours())}${pad(eat.getUTCMinutes())}${pad(eat.getUTCSeconds())}`;
}

export async function initiateStkPush(args: {
  phoneE164: string;
  amountCents: number;
  accountReference: string;
  description: string;
}): Promise<StkPushResult> {
  if (!isMpesaConfigured()) {
    const checkoutRequestId = `MOCK-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return {
      ok: true,
      mode: "mock",
      checkoutRequestId,
      merchantRequestId: "MOCK-MERCHANT",
      customerMessage: "Mock payment prompt sent to your phone"
    };
  }

  const token = await getAccessToken();
  if (!token) return { ok: false, error: "Failed to authenticate with Daraja" };

  const shortcode = String(process.env.MPESA_SHORTCODE);
  const passkey = String(process.env.MPESA_PASSKEY);

  // CRITICAL: Generate timestamp ONCE and use the same variable for both Password and body
  const timestamp = stkTimestamp();
  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");

  const body = {
    BusinessShortCode: shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: "CustomerPayBillOnline",
    Amount: Math.max(1, Math.round(args.amountCents / 100)),
    PartyA: args.phoneE164.replace("+", ""),
    PartyB: shortcode,
    PhoneNumber: args.phoneE164.replace("+", ""),
    CallBackURL: process.env.MPESA_CALLBACK_URL!,
    AccountReference: args.accountReference.slice(0, 12),
    TransactionDesc: args.description.slice(0, 13)
  };

  const res = await fetch(`${darajaBase()}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.CheckoutRequestID) {
    console.error("❌ SAFARICOM ERROR DETAILS:", JSON.stringify(json, null, 2));
    return { ok: false, error: json?.errorMessage ?? "STK push failed" };
  }

  return {
    ok: true,
    mode: "live",
    checkoutRequestId: json.CheckoutRequestID,
    merchantRequestId: json.MerchantRequestID,
    customerMessage: json.CustomerMessage ?? "Prompt sent to your phone"
  };
}