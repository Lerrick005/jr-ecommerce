import Link from "next/link";
import Image from "next/image";
import { shopConfig } from "@config";
import { prisma } from "@/lib/db";
import { listProducts, listCategories } from "@/server/repositories/product.repo";
import { ProductCard } from "@/components/product/ProductCard";
import { CategoryTile } from "@/components/layout/CategoryTile";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { MarqueeStrip } from "@/components/home/MarqueeStrip";
import { NewsletterForm } from "@/components/NewsletterForm";

export default async function HomePage() {
  const [categories, latest, testimonials] = await Promise.all([
    listCategories(),
    listProducts({ pageSize: 10 }),
    prisma.review.findMany({
      where: { approved: true, rating: { gte: 4 } },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { user: { select: { name: true } } }
    })
  ]);

  return (
    <>
      <HeroCarousel />

      <MarqueeStrip />

      {categories.length > 0 && (
        <section className="bg-ivory">
          <div className="jr-container py-20 lg:py-24">
            <div className="mb-12 max-w-xl">
              <p className="jr-eyebrow text-gold">Shop by category</p>
              <h2 className="jr-heading-lg mt-3">Everything you need</h2>
            </div>
            <div className="grid grid-cols-3 gap-x-4 gap-y-10 sm:grid-cols-5 lg:gap-x-6">
              {categories.slice(0, 10).map((c) => (
                <CategoryTile key={c.id} slug={c.slug} name={c.name} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="jr-container py-20 lg:py-24">
        <div className="mb-12 flex items-end justify-between">
          <div>
            <p className="jr-eyebrow text-gold">Just landed</p>
            <h2 className="jr-heading-lg mt-3">New arrivals</h2>
          </div>
          <Link href="/shop?sort=newest" className="jr-link text-xs uppercase tracking-[0.15em]">
            See all
          </Link>
        </div>
        {latest.items.length === 0 ? (
          <p className="text-sm text-muted">No products yet.</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4 sm:grid sm:grid-cols-3 lg:grid-cols-4 sm:overflow-visible sm:pb-0 sm:gap-x-6">
            {latest.items.slice(0, 10).map((p) => (
              <div key={p.id} className="min-w-[75vw] snap-start sm:min-w-0"><ProductCard product={p} /></div>
            ))}
          </div>
        )}
      </section>

      {testimonials.length > 0 && (
        <section className="jr-container py-20 lg:py-24">
          <div className="mb-12 max-w-xl">
            <p className="jr-eyebrow text-gold">From our customers</p>
            <h2 className="jr-heading-lg mt-3">What people are saying</h2>
          </div>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-3">
            {testimonials.map((r) => (
              <blockquote key={r.id} className="border-t border-line pt-6">
                <div className="mb-4 flex gap-1 text-amber">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className={n <= r.rating ? "text-amber" : "text-line"}>
                      {n <= r.rating ? "\u2605" : "\u2606"}
                    </span>
                  ))}
                </div>
                <p className="font-display text-lg leading-snug text-espresso">
                  "{r.body || r.title}"
                </p>
                <footer className="mt-4 text-[11px] uppercase tracking-[0.15em] text-muted">
                  — {r.user.name ?? "Verified buyer"}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      <section className="bg-espresso">
        <div className="jr-container py-20 lg:py-24 text-center">
          <p className="jr-eyebrow text-gold">Stay in the loop</p>
          <h2 className="jr-heading-lg mt-3 text-ivory">First to know about new drops</h2>
          <p className="mt-4 text-sm text-ivory/70">
            Sign up for occasional emails about new arrivals and offers. No spam, ever.
          </p>
          <div className="mt-8 max-w-md mx-auto">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}