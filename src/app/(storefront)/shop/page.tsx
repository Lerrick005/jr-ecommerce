import Link from "next/link";
import { listProducts } from "@/server/repositories/product.repo";
import { ProductCard } from "@/components/product/ProductCard";
import type { ProductSort } from "@/lib/product";
import { MarqueeStrip } from "@/components/home/MarqueeStrip";

const SORTS: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" }
];

export default async function ShopPage({
  searchParams
}: {
  searchParams: Promise<{ sort?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const sort = (SORTS.find((s) => s.value === sp.sort)?.value ?? "newest") as ProductSort;
  const q = sp.q?.trim();
  const page = sp.page ? Number(sp.page) : 1;

  const result = await listProducts({ sort, q, page });
  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));

  return (
    <div className="bg-ivory">
      <MarqueeStrip />

      <div className="jr-container py-16 lg:py-20">
        <p className="jr-eyebrow text-gold">The collection</p>
        <h1 className="jr-heading-xl mt-3">All products</h1>
        <p className="mt-3 text-sm text-muted">{result.total} item{result.total === 1 ? "" : "s"}</p>
      </div>

      <div className="jr-container">
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
          <p className="text-[11px] uppercase tracking-[0.15em] text-muted">Sort by</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {SORTS.map((s) => {
              const active = s.value === sort;
              const params = new URLSearchParams();
              if (s.value !== "newest") params.set("sort", s.value);
              if (q) params.set("q", q);
              const href = `/shop${params.toString() ? `?${params.toString()}` : ""}`;
              return (
                <Link
                  key={s.value}
                  href={href}
                  className={
                    "text-xs uppercase tracking-[0.15em] transition-colors " +
                    (active
                      ? "text-espresso underline underline-offset-8 decoration-[color:var(--jr-gold)]"
                      : "text-muted hover:text-espresso")
                  }
                >
                  {s.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="jr-container py-10 lg:py-14">
        {result.items.length === 0 ? (
          <p className="text-sm text-muted">No products found.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {result.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="mt-16 flex justify-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
              const active = p === page;
              const params = new URLSearchParams();
              if (p !== 1) params.set("page", String(p));
              if (sort !== "newest") params.set("sort", sort);
              if (q) params.set("q", q);
              return (
                <Link
                  key={p}
                  href={`/shop${params.toString() ? `?${params.toString()}` : ""}`}
                  className={
                    "flex h-10 w-10 items-center justify-center text-xs transition-colors " +
                    (active ? "bg-espresso text-ivory" : "text-muted hover:text-espresso")
                  }
                >
                  {p}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}