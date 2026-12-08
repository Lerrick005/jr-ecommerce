import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatKes } from "@/lib/money";

export default async function AdminNewArrivalsPage() {
  // Get products created in the last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const newArrivals = await prisma.product.findMany({
    where: {
      deletedAt: null,
      createdAt: { gte: thirtyDaysAgo }
    },
    orderBy: { createdAt: "desc" },
    include: {
      images: { take: 1 },
      category: true,
      variants: { select: { stock: true } }
    }
  });

  // Get products updated (restocked) in the last 7 days, but created earlier
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const restocks = await prisma.product.findMany({
    where: {
      deletedAt: null,
      createdAt: { lt: thirtyDaysAgo },
      updatedAt: { gte: sevenDaysAgo }
    },
    orderBy: { updatedAt: "desc" },
    take: 10,
    include: {
      images: { take: 1 },
      category: true,
      variants: { select: { stock: true } }
    }
  });

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-line pb-8">
        <div>
          <p className="jr-eyebrow text-gold">Inventory</p>
          <h1 className="jr-heading-lg mt-2 text-espresso">New Arrivals & Restocks</h1>
          <p className="mt-2 text-sm text-muted">Review new inventory before it hits the homepage.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/products/new" className="bg-espresso text-ivory px-6 py-3 text-[11px] uppercase tracking-[0.15em] hover:bg-gold transition-colors">
            + Add New Product
          </Link>
        </div>
      </div>

      <div className="space-y-12">
        {/* FRESH DROPS */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-display text-espresso">Fresh Drops <span className="text-xs text-muted font-sans uppercase tracking-widest ml-2">(Last 30 Days)</span></h2>
          </div>
          
          {newArrivals.length === 0 ? (
            <div className="border border-dashed border-line p-12 text-center text-sm text-muted">
              No new products added in the last 30 days.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {newArrivals.map((p) => {
                const stock = p.variants.reduce((sum, v) => sum + v.stock, 0);
                return (
                  <div key={p.id} className="border border-line bg-surface p-4 flex gap-4 group">
                    <div className="w-20 aspect-portrait bg-[#F0ECE4] flex-shrink-0 relative overflow-hidden">
                      {p.images[0] ? (
                        <img src={p.images[0].url} alt={p.name} className="w-full h-full object-contain p-1" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[9px] text-muted">No Img</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 py-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-gold">{p.category.name}</p>
                        <Link href={`/admin/products/${p.id}`} className="block text-sm text-espresso font-medium mt-1 truncate hover:text-gold transition-colors">{p.name}</Link>
                        <p className="text-xs text-muted mt-1">{formatKes(p.basePriceCents)}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className={"text-[10px] uppercase tracking-wider " + (stock > 0 ? "text-emerald-700" : "text-sale")}>
                          {stock > 0 ? `${stock} in stock` : "Sold Out"}
                        </span>
                        <span className="text-[10px] text-muted">{p.createdAt.toLocaleDateString("en-KE", { month: "short", day: "numeric" })}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* RESTOCKS */}
        {restocks.length > 0 && (
          <section className="pt-8 border-t border-line">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-display text-espresso">Recently Restocked <span className="text-xs text-muted font-sans uppercase tracking-widest ml-2">(Updated Last 7 Days)</span></h2>
            </div>
            <div className="border border-line bg-surface">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-line text-[10px] uppercase tracking-[0.15em] text-muted">
                  <tr>
                    <th className="p-4 font-normal">Product</th>
                    <th className="p-4 font-normal">Category</th>
                    <th className="p-4 font-normal">Price</th>
                    <th className="p-4 font-normal">Stock</th>
                    <th className="p-4 font-normal text-right">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {restocks.map((p) => {
                    const stock = p.variants.reduce((sum, v) => sum + v.stock, 0);
                    return (
                      <tr key={p.id} className="hover:bg-[#F0ECE4] transition-colors group">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 aspect-portrait bg-[#F0ECE4] relative overflow-hidden flex-shrink-0">
                              {p.images[0] && <img src={p.images[0].url} alt="" className="w-full h-full object-contain p-1" />}
                            </div>
                            <Link href={`/admin/products/${p.id}`} className="text-espresso group-hover:text-gold transition-colors">{p.name}</Link>
                          </div>
                        </td>
                        <td className="p-4 text-muted">{p.category.name}</td>
                        <td className="p-4 tabular-nums">{formatKes(p.basePriceCents)}</td>
                        <td className="p-4">
                          <span className={"text-[10px] uppercase tracking-wider " + (stock > 0 ? "text-emerald-700" : "text-sale")}>
                            {stock > 0 ? `${stock} in stock` : "Sold Out"}
                          </span>
                        </td>
                        <td className="p-4 text-xs text-muted text-right">
                          {p.updatedAt.toLocaleDateString("en-KE", { month: "short", day: "numeric" })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}