"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatKes, computeTotals } from "@/lib/money";

type Zone = {
  id: string;
  name: string;
  counties: string[];
  baseFeeCents: number;
  freeAboveCents: number | null;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
};

type Props = {
  zones: Zone[];
  defaultEmail: string;
  defaultName: string;
};

const COUNTIES = [
  "Nairobi", "Kiambu", "Machakos", "Kajiado", "Mombasa", "Kisumu", "Nakuru", "Uasin Gishu",
  "Nyeri", "Meru", "Kakamega", "Bungoma", "Kilifi", "Kisii", "Narok", "Laikipia",
  "Murang'a", "Embu", "Kitui", "Bomet", "Kericho", "Trans Nzoia", "Busia", "Siaya"
];

export function CheckoutFlow({ zones, defaultEmail, defaultName }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState(defaultEmail);
  const [fullName, setFullName] = useState(defaultName);
  const [phone, setPhone] = useState("");
  const [county, setCounty] = useState("Nairobi");
  const [town, setTown] = useState("");
  const [area, setArea] = useState("");
  const [landmark, setLandmark] = useState("");
  const [notes, setNotes] = useState("");
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [idempotencyKey] = useState(() => `co_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);

  const zone = zones.find((z) => z.id === zoneId);

  async function submitPayment() {
    setBusy(true);
    setError(null);

    const orderRes = await fetch("/api/v1/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        address: { fullName, phone, county, town, area, landmark, deliveryNotes: notes },
        deliveryZoneId: zoneId,
        paymentMethod: "MPESA",
        mpesaPhone,
        idempotencyKey
      })
    });
    const orderJson = await orderRes.json();
    if (!orderRes.ok) {
      setBusy(false);
      setError(orderJson?.error?.message ?? "Could not create order");
      return;
    }
    const orderNumber = orderJson.data.orderNumber;

    const initRes = await fetch("/api/v1/payments/mpesa/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, phone: mpesaPhone })
    });
    const initJson = await initRes.json();
    if (!initRes.ok) {
      setBusy(false);
      setError(initJson?.error?.message ?? "M-Pesa prompt failed");
      return;
    }

    if (initJson.data.mode === "mock") {
      setTimeout(async () => {
        await fetch("/api/v1/payments/mpesa/callback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mock: true, checkoutRequestId: initJson.data.checkoutRequestId, success: true })
        });
        router.push(`/checkout/success?order=${orderNumber}`);
      }, 1500);
      return;
    }

    router.push(`/checkout/success?order=${orderNumber}&pending=1`);
  }

  const totals = computeTotals({
    subtotalCents: 0,
    deliveryFeeCents: zone?.baseFeeCents ?? 0,
    vatPercent: 16,
    pricesIncludeVat: true
  });

  return (
    <div className="bg-ivory min-h-screen">
      <div className="jr-container py-12 lg:py-20">
        <div className="mb-10 text-center">
          <p className="jr-eyebrow text-gold">Secure Checkout</p>
          <h1 className="jr-heading-lg mt-2">Complete your order</h1>
          <p className="mt-3 text-sm text-muted">Step {step} of 3</p>
        </div>

        <div className="grid gap-12 lg:gap-20 md:grid-cols-12">
          <div className="md:col-span-7 lg:col-span-8">

            {step === 1 && (
              <section className="space-y-6">
                <h2 className="text-xl font-display text-espresso border-b border-line pb-4">1. Contact & Delivery</h2>
                
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="jr-eyebrow text-muted mb-2 block">Email address</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="jr-eyebrow text-muted mb-2 block">Full name</label>
                    <input value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="jr-eyebrow text-muted mb-2 block">Phone number</label>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="07XX XXX XXX" required className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors placeholder:text-muted/50" />
                  </div>
                  <div>
                    <label className="jr-eyebrow text-muted mb-2 block">County</label>
                    <select value={county} onChange={(e) => setCounty(e.target.value)} className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors">
                      {COUNTIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="jr-eyebrow text-muted mb-2 block">Town / Area</label>
                    <input value={town} onChange={(e) => setTown(e.target.value)} required className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="jr-eyebrow text-muted mb-2 block">Landmark (Optional)</label>
                    <input value={landmark} onChange={(e) => setLandmark(e.target.value)} className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors" />
                  </div>
                </div>

                <div className="pt-6">
                  <button type="button" onClick={() => setStep(2)} disabled={!email || !fullName || !phone || !town} className="w-full bg-espresso text-ivory py-4 text-[12px] uppercase tracking-[0.15em] hover:bg-gold transition-colors disabled:opacity-50">
                    Continue to Delivery
                  </button>
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="space-y-6">
                <h2 className="text-xl font-display text-espresso border-b border-line pb-4">2. Delivery Method</h2>
                <div className="space-y-3">
                  {zones.map((z) => (
                    <label key={z.id} className={"flex items-start gap-4 border p-4 cursor-pointer transition-colors " + (z.id === zoneId ? "border-espresso bg-[#F0ECE4]" : "border-line hover:border-espresso/50")}>
                      <input type="radio" name="zone" checked={z.id === zoneId} onChange={() => setZoneId(z.id)} className="mt-1 accent-espresso" />
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <p className="text-sm font-medium text-espresso">{z.name}</p>
                          <p className="text-sm tabular-nums text-espresso">{formatKes(z.baseFeeCents)}</p>
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          {z.counties.includes("*") ? "Countrywide" : z.counties.join(", ")} • {z.estimatedDaysMin}-{z.estimatedDaysMax} days
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setStep(1)} className="px-6 py-4 text-[12px] uppercase tracking-[0.15em] border border-line text-espresso hover:border-espresso transition-colors">Back</button>
                  <button type="button" onClick={() => setStep(3)} className="flex-1 bg-espresso text-ivory py-4 text-[12px] uppercase tracking-[0.15em] hover:bg-gold transition-colors">Continue to Payment</button>
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="space-y-6">
                <h2 className="text-xl font-display text-espresso border-b border-line pb-4">3. Payment</h2>
                <div className="bg-[#F0ECE4] p-6 border border-line">
                  <p className="jr-eyebrow text-espresso mb-2">M-Pesa Express</p>
                  <p className="text-sm text-muted mb-6">Enter your M-Pesa number. We will send an STK push to your phone to complete the payment securely.</p>
                  <label className="jr-eyebrow text-muted mb-2 block">M-Pesa Number</label>
                  <input
                    value={mpesaPhone}
                    onChange={(e) => setMpesaPhone(e.target.value)}
                    placeholder="07XX XXX XXX"
                    className="w-full bg-ivory border border-line px-4 py-3 text-sm text-espresso focus:border-espresso focus:outline-none transition-colors"
                  />
                </div>
                {error && <p className="text-sm text-sale bg-sale/10 p-3 border border-sale/20">{error}</p>}
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setStep(2)} className="px-6 py-4 text-[12px] uppercase tracking-[0.15em] border border-line text-espresso hover:border-espresso transition-colors">Back</button>
                  <button type="button" onClick={submitPayment} disabled={busy || !mpesaPhone} className="flex-1 bg-espresso text-ivory py-4 text-[12px] uppercase tracking-[0.15em] hover:bg-gold transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                    {busy ? "Processing..." : `Pay ${formatKes(totals.deliveryFeeCents)} & Place Order`}
                  </button>
                </div>
              </section>
            )}

          </div>

          <aside className="md:col-span-5 lg:col-span-4 h-fit">
            <div className="bg-surface p-6 sm:p-8 border border-line">
              <h3 className="font-display text-xl text-espresso mb-6">Order Summary</h3>
              <div className="space-y-4 text-sm border-b border-line pb-6 mb-6">
                <div className="flex justify-between">
                  <span className="text-muted">Items</span>
                  <span className="text-espresso">Calculated in cart</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Delivery</span>
                  <span className="text-espresso tabular-nums">{formatKes(totals.deliveryFeeCents)}</span>
                </div>
              </div>
              <div className="flex justify-between items-baseline mb-6">
                <span className="text-sm font-medium text-espresso">Total to pay now</span>
                <span className="font-display text-xl text-espresso tabular-nums">{formatKes(totals.deliveryFeeCents)}</span>
              </div>

              <div className="space-y-3 pt-6 border-t border-line text-[11px] uppercase tracking-[0.1em] text-muted">
                <p className="flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
                  Secure Guest Checkout
                </p>
                <p className="flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>
                  7-Day Returns
                </p>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}