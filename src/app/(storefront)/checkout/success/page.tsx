import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatKes } from "@/lib/money";
import Image from "next/image";

export default async function SuccessPage({
  searchParams
}: {
  searchParams: Promise<{ order?: string; pending?: string }>;
}) {
  const sp = await searchParams;
  const settings = await prisma.storeSettings.findUnique({ where: { id: "1" } });
  const whatsappNumber = settings?.whatsappNumber ?? "";
  const orderNumber = sp.order;
  const pending = sp.pending === "1";

  if (!orderNumber) {
    return (
      <div className="bg-ivory min-h-screen flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="jr-heading-lg">No order number</h1>
          <Link href="/" className="mt-8 inline-flex bg-espresso text-ivory px-8 py-4 text-[12px] uppercase tracking-[0.15em] hover:bg-gold transition-colors">Return Home</Link>
        </div>
      </div>
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: { include: { variant: { include: { product: { include: { images: true } } } } } } }
  });

  if (!order) {
    return (
      <div className="bg-ivory min-h-screen flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="jr-heading-lg">Order not found</h1>
          <Link href="/" className="mt-8 inline-flex bg-espresso text-ivory px-8 py-4 text-[12px] uppercase tracking-[0.15em] hover:bg-gold transition-colors">Return Home</Link>
        </div>
      </div>
    );
  }

  const isPaid = order.status === "PAID";

  return (
    <div className="bg-ivory min-h-screen py-16 lg:py-24">
      <div className="jr-container max-w-3xl mx-auto">
        
        <div className="text-center mb-12">
          <p className="jr-eyebrow text-gold">{pending ? "Payment Pending" : "Thank you"}</p>
          <h1 className="font-display text-4xl lg:text-5xl text-espresso mt-3">
            {isPaid ? "Order confirmed." : pending ? "Waiting for payment." : "Order received."}
          </h1>
          <p className="mt-4 text-sm text-muted max-w-md mx-auto">
            {isPaid 
              ? "We have received your payment and are preparing your items. You will receive an email confirmation shortly."
              : "We have sent an M-Pesa prompt to your phone. Please enter your PIN to complete the order. This page will update automatically."}
          </p>
        </div>

        {pending && !isPaid && (
          <div className="mb-10 bg-amber/10 border border-amber/30 p-4 flex items-start gap-4">
            <span className="flex h-3 w-3 relative mt-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber"></span>
            </span>
            <div>
              <p className="text-sm font-medium text-espresso">Awaiting M-Pesa Confirmation</p>
              <p className="text-xs text-muted mt-1">Check your phone for the Safaricom prompt. If it does not arrive, check your network connection or try again.</p>
            </div>
          </div>
        )}

        <div className="bg-surface border border-line p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-line pb-6 mb-6 gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.15em] text-muted mb-1">Order Number</p>
              <p className="font-display text-xl text-espresso">{order.orderNumber}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] uppercase tracking-[0.15em] text-muted mb-1">Total Amount</p>
              <p className="font-display text-xl text-emerald-700 tabular-nums">{formatKes(order.totalCents)}</p>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <p className="text-[11px] uppercase tracking-[0.15em] text-espresso font-medium">Items in this order</p>
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 py-3 border-b border-line/50 last:border-0">
                <div className="relative w-16 aspect-portrait bg-[#F0ECE4] overflow-hidden">
                  <Image src={item.variant.product.images[0]?.url || "/images/placeholder.svg"} alt={item.variant.product.name} fill className="object-contain p-2" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-espresso">{item.variant.product.name}</p>
                  <p className="text-xs text-muted mt-1">{item.variant.colour} {item.variant.size ? `- ${item.variant.size}` : ""} x {item.quantity}</p>
                </div>
                <p className="text-sm tabular-nums text-espresso">{formatKes(item.priceCents * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-line pt-6">
            <p className="text-[11px] uppercase tracking-[0.15em] text-muted mb-2">Delivery Address</p>
            <p className="text-sm text-espresso">{order.customerName}</p>
            <p className="text-sm text-muted">{order.customerPhone}</p>
            <p className="text-sm text-muted mt-1">{order.deliveryAddressJson?.town}, {order.deliveryAddressJson?.county}</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/shop" className="w-full sm:w-auto bg-espresso text-ivory px-8 py-4 text-[12px] uppercase tracking-[0.15em] text-center hover:bg-gold transition-colors">
            Continue shopping
          </Link>
          <a href={`https://wa.me/254111240296?text=Hi, I need help with my order ${order.orderNumber}`} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto border border-espresso text-espresso px-8 py-4 text-[12px] uppercase tracking-[0.15em] text-center hover:bg-espresso hover:text-ivory transition-colors">
            Chat with us
          </a>
        </div>

      </div>
    </div>
  );
}