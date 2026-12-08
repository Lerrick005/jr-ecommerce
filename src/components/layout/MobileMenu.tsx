"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Category = { id: string; slug: string; name: string };

export function MobileMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-2 -ml-2 text-espresso hover:text-gold transition-colors">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-espresso/40 backdrop-blur-sm" />
          <div className="relative h-full w-80 max-w-[85vw] bg-ivory shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-6 h-20 border-b border-line">
              <span className="font-display text-xl text-espresso">Menu</span>
              <button onClick={() => setOpen(false)} aria-label="Close" className="p-2 -mr-2 hover:text-gold transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-2">
              <Link href="/shop" className="block px-6 py-3 text-sm uppercase tracking-[0.15em] text-espresso hover:text-gold transition-colors border-b border-line/50">All</Link>
              {categories.map((c) => (
                <Link key={c.id} href={`/shop/${c.slug}`} className="block px-6 py-3 text-sm uppercase tracking-[0.15em] text-espresso hover:text-gold transition-colors border-b border-line/50">
                  {c.name}
                </Link>
              ))}
            </nav>
            <div className="border-t border-line px-6 py-4 space-y-3">
              <Link href="/wishlist" className="block text-xs uppercase tracking-[0.15em] text-muted hover:text-espresso transition-colors">Wishlist</Link>
              <Link href="/account" className="block text-xs uppercase tracking-[0.15em] text-muted hover:text-espresso transition-colors">Account</Link>
              <Link href="/cart" className="block text-xs uppercase tracking-[0.15em] text-muted hover:text-espresso transition-colors">Shopping bag</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}