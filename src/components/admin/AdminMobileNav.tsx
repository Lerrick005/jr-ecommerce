"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { shopConfig } from "@config";

export function AdminMobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { name: "Dashboard", href: "/admin" },
    { name: "Orders", href: "/admin/orders" },
    { name: "Products", href: "/admin/products" },
    { name: "New Arrivals", href: "/admin/new-arrivals" },
    { name: "Categories", href: "/admin/categories" },
    { name: "Customers", href: "/admin/customers" },
    { name: "Settings", href: "/admin/settings" },
  ];

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between bg-espresso text-ivory px-4 h-16 sticky top-0 z-40">
        <Link href="/admin" className="font-display text-lg tracking-tight">
          {shopConfig.brand.name} <span className="text-gold text-[10px] uppercase tracking-widest ml-1">Admin</span>
        </Link>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-2 -mr-2 hover:text-gold transition-colors">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative h-full w-72 max-w-[80vw] bg-espresso text-ivory flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 h-16 border-b border-ivory/10">
              <span className="font-display text-lg text-ivory">Menu</span>
              <button onClick={() => setOpen(false)} aria-label="Close" className="p-2 -mr-2 text-ivory/70 hover:text-ivory transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={"block px-6 py-3 text-[12px] uppercase tracking-[0.15em] transition-colors " + (active ? "bg-ivory/10 text-gold" : "text-ivory/70 hover:text-ivory hover:bg-ivory/5")}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <div className="p-6 border-t border-ivory/10">
              <Link href="/" onClick={() => setOpen(false)} className="block text-[11px] uppercase tracking-[0.15em] text-gold hover:text-ivory transition-colors">
                ← Back to Store
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}