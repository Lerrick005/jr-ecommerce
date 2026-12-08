import { listProducts } from "@/server/repositories/product.repo";
import { ProductCard } from "@/components/product/ProductCard";

export default async function SearchPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";

  const result = q
    ? await listProducts({ q, pageSize: 40 })
    : { items: [], total: 0, page: 1, pageSize: 40 };

  return (
    <div className="bg-ivory min-h-screen">
      <div className="jr-container py-16 lg:py-24">
        <p className="jr-eyebrow text-gold">Discovery</p>
        <h1 className="jr-heading-lg mt-2">Search</h1>
        <form method="get" className="mt-10 flex max-w-xl items-end gap-4 border-b border-espresso/30 pb-2">
          <input name="q" defaultValue={q} placeholder="What are you looking for?" className="flex-1 bg-transparent text-lg text-espresso placeholder:text-muted focus:outline-none" />
          <button type="submit" aria-label="Search" className="p-2 hover:text-gold transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </button>
        </form>
      </div>
      <div className="jr-container pb-20">
        {q && <p className="mb-8 text-sm text-muted">{result.total} result{result.total === 1 ? "" : "s"} for <strong className="text-espresso">&ldquo;{q}&rdquo;</strong></p>}
        {result.items.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {result.items.map((p) => (<ProductCard key={p.id} product={p} />))}
          </div>
        )}
        {q && result.items.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-muted">No products matched your search.</p>
            <p className="mt-2 text-sm text-muted">Try checking your spelling or use more general terms.</p>
          </div>
        )}
      </div>
    </div>
  );
}