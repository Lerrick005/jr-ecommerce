import { NextResponse } from "next/server";
import { markPaymentSucceeded, markPaymentFailed } from "@/server/services/payment.service";
import { prisma } from "@/lib/db";

// Safaricom Daraja callback IPs (Kenya).
// Verify against https://developer.safaricom.co.ke before going live.
const SAFARICOM_IPS = new Set([
  "196.201.214.200",
  "196.201.214.206",
  "196.201.213.114",
  "196.201.214.207",
  "196.201.214.208",
  "196.201.213.44",
  "196.201.212.127",
  "196.201.212.138",
  "196.201.212.129",
  "196.201.212.136",
  "196.201.212.74",
  "196.201.212.69",
]);

function clientIp(req: Request): string | null {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]?.trim() ?? null;
  return req.headers.get("x-real-ip");
}

function isAllowedSource(req: Request): boolean {
  // Dev / staging: allow everything (so ngrok testing works).
  // Production: enforce Safaricom IP allowlist.
  if (process.env.MPESA_ENV !== "production") return true;
  const ip = clientIp(req);
  if (!ip) return false;
  return SAFARICOM_IPS.has(ip);
}

export async function POST(req: Request) {
  // 1. Source IP allowlist (production only)
  if (!isAllowedSource(req)) {
    console.warn("[mpesa-callback] rejected: non-Safaricom IP", clientIp(req));
    return NextResponse.json(
      { ResultCode: 1, ResultDesc: "Forbidden" },
      { status: 403 }
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Invalid JSON" }, { status: 400 });
  }

  // 2. MOCK mode - dev only, hard-blocked in production
  if (body?.mock === true && body?.checkoutRequestId) {
    if (process.env.MPESA_ENV === "production") {
      console.error("[mpesa-callback] MOCK payload received in production - rejected");
      return NextResponse.json({ ResultCode: 1, ResultDesc: "Forbidden" }, { status: 403 });
    }

    const checkoutRequestId = String(body.checkoutRequestId);
    const success = body.success !== false;

    const payment = await prisma.payment.findFirst({
      where: { providerRef: checkoutRequestId },
    });
    if (!payment) {
      return NextResponse.json({ ResultCode: 1, ResultDesc: "Unknown payment" }, { status: 404 });
    }

    if (success) {
      await markPaymentSucceeded({
        providerRef: checkoutRequestId,
        receiptNumber: `MOCK-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        payload: { mock: true },
      });
    } else {
      await markPaymentFailed({ providerRef: checkoutRequestId, reason: "Mock failure" });
    }
    return NextResponse.json({ ok: true });
  }

  // 3. LIVE mode: Daraja payload
  const cb = body?.Body?.stkCallback;
  if (!cb) {
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Missing Body" }, { status: 400 });
  }

  const checkoutRequestId = String(cb.CheckoutRequestID ?? "");
  const resultCode = Number(cb.ResultCode);

  if (!checkoutRequestId) {
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Missing CheckoutRequestID" }, { status: 400 });
  }

  // 4. Cross-check against our own Payment record
  const payment = await prisma.payment.findFirst({
    where: { providerRef: checkoutRequestId },
    include: { order: true },
  });

  if (!payment) {
    console.warn("[mpesa-callback] unknown CheckoutRequestID", checkoutRequestId);
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Unknown payment" }, { status: 404 });
  }

  if (payment.status === "SUCCEEDED") {
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Already processed" });
  }

  if (resultCode === 0) {
    const items: any[] = cb.CallbackMetadata?.Item ?? [];
    const amount = Number(items.find((i) => i.Name === "Amount")?.Value);
    const receipt = String(items.find((i) => i.Name === "MpesaReceiptNumber")?.Value ?? "");
    const phone = String(items.find((i) => i.Name === "PhoneNumber")?.Value ?? "");

    // 5. Amount must match what we charged (KES)
    const expectedKes = payment.amountCents / 100;
    if (!Number.isFinite(amount) || Math.abs(amount - expectedKes) > 0.01) {
      console.error(
        `[mpesa-callback] amount mismatch: expected ${expectedKes} KES, got ${amount}`
      );
      return NextResponse.json(
        { ResultCode: 1, ResultDesc: "Amount mismatch" },
        { status: 422 }
      );
    }

    // 6. Receipt number required
    if (!receipt) {
      return NextResponse.json(
        { ResultCode: 1, ResultDesc: "Missing receipt" },
        { status: 422 }
      );
    }

    // 7. Phone must match what we initiated with
    const initiatedPhone =
      (payment.providerPayloadJson as any)?.phoneE164?.replace("+", "") ?? null;
    if (initiatedPhone && phone && initiatedPhone !== phone) {
      console.error(
        `[mpesa-callback] phone mismatch: initiated ${initiatedPhone}, callback ${phone}`
      );
      return NextResponse.json(
        { ResultCode: 1, ResultDesc: "Phone mismatch" },
        { status: 422 }
      );
    }

    await markPaymentSucceeded({
      providerRef: checkoutRequestId,
      receiptNumber: receipt,
      payload: cb,
    });
  } else {
    await markPaymentFailed({
      providerRef: checkoutRequestId,
      reason: cb.ResultDesc ?? `ResultCode ${resultCode}`,
    });
  }

  return NextResponse.json({ ResultCode: 0, ResultDesc: "OK" });
}
