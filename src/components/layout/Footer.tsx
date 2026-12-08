import Link from "next/link";
import { prisma } from "@/lib/db";

export async function Footer() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "1" } });
  const year = new Date().getFullYear();
  const brandName = settings?.brandName ?? "J&R Ecommerce";

  return (
    <footer className="bg-ink text-ivory mt-20">
      <div className="jr-container grid grid-cols-2 gap-x-6 gap-y-12 py-16 sm:grid-cols-4 lg:py-20">
        <div className="col-span-2 sm:col-span-1">
          <p className="font-display text-2xl text-ivory">{brandName}</p>
          <p className="mt-4 text-sm leading-relaxed text-ivory/60">
            Kenyan e-commerce for a life well-lived. Curated products, delivered nationwide.
          </p>
          <div className="mt-6 space-y-2 text-xs text-ivory/60">
            <p><a href={`mailto:${settings?.supportEmail ?? "hello@jrecommerce.co.ke"}`} className="hover:text-ivory transition-colors">{settings?.supportEmail ?? "hello@jrecommerce.co.ke"}</a></p>
            <p><a href={`tel:${settings?.supportPhone ?? "+254 700 000 000"}`} className="hover:text-ivory transition-colors">{settings?.supportPhone ?? "+254 700 000 000"}</a></p>
            <p>{settings?.address ?? "Nairobi, Kenya"}</p>
          </div>
        </div>

        <div>
          <p className="mb-4 text-[11px] uppercase tracking-[0.15em] text-ivory/70">Shop</p>
          <ul className="space-y-3 text-sm">
            <li><Link href="/shop" className="text-ivory/70 hover:text-ivory transition-colors">All products</Link></li>
            <li><Link href="/shop/women" className="text-ivory/70 hover:text-ivory transition-colors">Women</Link></li>
            <li><Link href="/shop/men" className="text-ivory/70 hover:text-ivory transition-colors">Men</Link></li>
            <li><Link href="/shop/bags" className="text-ivory/70 hover:text-ivory transition-colors">Bags</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[11px] uppercase tracking-[0.15em] text-ivory/70">Help</p>
          <ul className="space-y-3 text-sm">
            <li><Link href="/delivery" className="text-ivory/70 hover:text-ivory transition-colors">Delivery</Link></li>
            <li><Link href="/returns" className="text-ivory/70 hover:text-ivory transition-colors">Returns</Link></li>
            <li><Link href="/contact" className="text-ivory/70 hover:text-ivory transition-colors">Contact</Link></li>
            <li><Link href="/size-guide" className="text-ivory/70 hover:text-ivory transition-colors">Size guide</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-[11px] uppercase tracking-[0.15em] text-ivory/70">Legal</p>
          <ul className="space-y-3 text-sm">
            <li><Link href="/privacy" className="text-ivory/70 hover:text-ivory transition-colors">Privacy</Link></li>
            <li><Link href="/terms" className="text-ivory/70 hover:text-ivory transition-colors">Terms</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="jr-container flex flex-wrap items-center justify-between gap-3 py-6 text-[11px] uppercase tracking-[0.15em] text-ivory/50">
          <span>&copy; {year} {brandName}. All rights reserved.</span>
          <span>M-Pesa · Visa · Mastercard · COD</span>
        </div>
      </div>
    </footer>
  );
}