"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { formatKes, discountPercent } from "@/lib/money";

type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  basePriceCents: number;
  compareAtCents: number | null;
  category: { slug: string };
  images: Array<{ url: string; altText: string | null }>;
  variants: Array<{ id: string; size: string | null; colour: string | null; stock: number }>;
  reviews?: Array<{ rating: number }>;
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const [adding, setAdding] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const discount = discountPercent(product.basePriceCents, product.compareAtCents);
  const primary = product.images[0]?.url ?? "/images/placeholder.svg";
  const hover = product.images[1]?.url;
  const inStock = product.variants.some((v) => v.stock > 0);
  const firstAvailable = product.variants.find((v) => v.stock > 0);
  const href = `/shop/${product.category.slug}/${product.slug}`;

  async function quickAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (!firstAvailable) return;
    setAdding(true);
    try {
      const res = await fetch("/api/v1/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ variantId: firstAvailable.id, quantity: 1 }) });
      if (res.ok) toast.success("Added to bag"); else toast.error("Could not add to bag");
    } catch { toast.error("Could not add to bag"); }
    finally { setAdding(false); }
  }

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    const next = !wishlisted;
    setWishlisted(next);
    try {
      const res = await fetch("/api/v1/wishlist", { method: next ? "POST" : "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product.id }) });
      if (!res.ok) throw new Error();
      toast.success(next ? "Saved" : "Removed");
    } catch { setWishlisted(!next); toast.error("Please sign in to save"); }
  }

  return (
    <article className="group relative">
      <Link href={href} className="block relative aspect-portrait overflow-hidden bg-[#F0ECE4]">
        <Image src={primary} alt={product.images[0]?.altText ?? product.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className={"object-contain p-4 transition-all duration-700 ease-out group-hover:scale-[1.05] " + (hover ? "group-hover:opacity-0" : "")} />
        {hover && (
          <Image src={hover} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-contain p-4 opacity-0 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-[1.05]" />
        )}
        {!inStock && <span className="absolute top-3 left-3 bg-espresso text-white text-[10px] font-medium uppercase tracking-[0.12em] px-2 py-1">Sold out</span>}
        {discount !== null && <span className="absolute top-3 left-3 bg-ivory text-espresso text-[10px] font-medium uppercase tracking-[0.12em] px-2 py-1">Sale</span>}
        <button onClick={toggleWishlist} aria-label="Wishlist" className={"absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 text-espresso backdrop-blur-sm transition-all duration-300 opacity-100 md:opacity-0 md:group-hover:opacity-100 hover:bg-espresso hover:text-ivory " + (wishlisted ? "text-gold" : "")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill={wishlisted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
          </svg>
        </button>
        <button onClick={quickAdd} disabled={adding || !inStock} className="absolute inset-x-3 bottom-3 z-10 bg-espresso/95 text-ivory text-[11px] font-medium uppercase tracking-[0.15em] py-3 backdrop-blur-sm transition-all duration-300 opacity-100 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 hover:bg-gold disabled:opacity-50 disabled:cursor-not-allowed">
          {adding ? "Adding…" : inStock ? "Quick add" : "Sold out"}
        </button>
      </Link>
      <div className="mt-3 space-y-1">
        <Link href={href} className="block">
          <h3 className="font-display text-[15px] leading-snug text-espresso transition-colors group-hover:text-gold">{product.name}</h3>
        </Link>
        <p className="text-sm text-muted tabular-nums">
          {formatKes(product.basePriceCents)}
          {product.compareAtCents && <span className="ml-2 line-through decoration-[color:var(--jr-line)]">{formatKes(product.compareAtCents)}</span>}
        </p>
      </div>
    </article>
  );
}