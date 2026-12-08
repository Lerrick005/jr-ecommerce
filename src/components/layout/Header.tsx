import Link from "next/link";
import { prisma } from "@/lib/db";
import { listCategories } from "@/server/repositories/product.repo";
import { BagBadge } from "@/components/bag/BagBadge";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { MobileMenu } from "@/components/layout/MobileMenu";

export async function Header() {
  const [categories, settings] = await Promise.all([
    listCategories(),
    prisma.storeSettings.findUnique({ where: { id: "1" } })
  ]);
  const announcement = settings?.announcement ?? "Complimentary delivery over KSh 5,000 | M-Pesa | Card | Cash on delivery";
  const brandName = settings?.brandName ?? "J&R Ecommerce";

  return (
    <header className="sticky top-0 z-30 bg-ivory border-b border-line">
      <AnnouncementBar message={announcement} />
      <div className="jr-container flex h-20 items-center justify-between gap-4">
        <div className="md:hidden"><MobileMenu categories={categories} /></div>
        <Link href="/" className="flex items-center whitespace-nowrap shrink-0">
          <span className="font-display text-2xl lg:text-3xl tracking-tight text-espresso">{brandName}</span>
        </Link>
        <form action="/search" method="get" className="hidden flex-1 max-w-md md:flex items-center relative ml-8">
          <input name="q" type="search" placeholder="Search" className="w-full bg-transparent border-b border-espresso/30 pl-0 pr-10 py-2 text-sm text-espresso placeholder:text-muted focus:outline-none focus:border-espresso transition-colors" />
          <button type="submit" aria-label="Search" className="absolute right-0 top-1/2 -translate-y-1/2 p-1 hover:text-gold transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </button>
        </form>
        <nav className="flex items-center gap-3 lg:gap-5">
          <Link href="/search" aria-label="Search" className="md:hidden p-2 hover:text-gold transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </Link>
          <Link href="/wishlist" aria-label="Wishlist" className="hidden sm:flex p-2 hover:text-gold transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
          </Link>
          <Link href="/account" aria-label="Account" className="hidden sm:flex p-2 hover:text-gold transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </Link>
          <BagBadge />
        </nav>
      </div>
      {categories.length > 0 && (
        <nav className="hidden md:block border-t border-line">
          <div className="jr-container flex items-center justify-center gap-6 lg:gap-10 py-4 overflow-x-auto">
            <Link href="/shop" className="text-[12px] uppercase tracking-[0.15em] text-espresso hover:text-gold transition-colors whitespace-nowrap">All</Link>
            {categories.map((c) => (
              <Link key={c.id} href={`/shop/${c.slug}`} className="text-[12px] uppercase tracking-[0.15em] text-espresso hover:text-gold transition-colors whitespace-nowrap">{c.name}</Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}