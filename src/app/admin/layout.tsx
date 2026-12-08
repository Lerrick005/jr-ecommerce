import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const settings = await prisma.storeSettings.findUnique({ where: { id: "1" } });
  const brandName = settings?.brandName ?? "J&R Ecommerce";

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
    <div className="min-h-screen bg-ivory flex flex-col md:flex-row">
      
      {/* Mobile Navigation */}
      <AdminMobileNav brandName={brandName} />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-espresso text-ivory flex-shrink-0 flex-col sticky top-0 h-screen">
        <div className="h-20 flex items-center px-6 border-b border-ivory/10">
          <Link href="/admin" className="font-display text-xl tracking-tight text-ivory truncate">
            {brandName} <span className="text-gold text-[10px] uppercase tracking-widest ml-1">Admin</span>
          </Link>
        </div>

        <nav className="flex-1 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="block px-6 py-3 text-[12px] uppercase tracking-[0.15em] text-ivory/70 hover:text-ivory hover:bg-ivory/5 transition-colors"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-ivory/10">
          <Link href="/" className="block text-[11px] uppercase tracking-[0.15em] text-gold hover:text-ivory transition-colors mb-4">
            ← Back to Store
          </Link>
          <div className="text-xs text-ivory/50 truncate">
            <p>{session?.user?.name ?? "Admin"}</p>
            <p>{session?.user?.email ?? "admin@jrecommerce.co.ke"}</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 p-4 sm:p-6 md:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}