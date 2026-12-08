import { PrismaClient, Prisma } from "@prisma/client";
const prisma = new PrismaClient();

async function tryIt(label: string, fn: () => Promise<any>) {
  process.stdout.write(`-> ${label}: `);
  try { const r = await fn(); console.log("OK", Array.isArray(r) ? r.length : r); }
  catch (e: any) { console.log("FAIL"); console.error("   ", e.constructor?.name, "|", e.message); if (e.meta) console.error("    meta:", JSON.stringify(e.meta)); }
}

async function main() {
  const where: Prisma.ProductWhereInput = { active: true, deletedAt: null };
  const orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };

  await tryIt("count (trivial where)", () => prisma.product.count({ where }));
  await tryIt("findMany minimal",   () => prisma.product.findMany({ where, orderBy, take: 1 }));
  await tryIt("findMany full select", () => prisma.product.findMany({
    where, orderBy, take: 1, select: {
      id: true, slug: true, name: true, basePriceCents: true, compareAtCents: true, currency: true,
      category: { select: { slug: true, name: true } },
      images: { orderBy: { position: "asc" }, take: 2, select: { url: true, altText: true, colour: true } },
      variants: { where: { active: true, deletedAt: null }, select: { id: true, size: true, colour: true, stock: true } },
      reviews: { where: { approved: true }, select: { rating: true } },
    },
  }));
  await tryIt("pg_trgm similarity()", () => prisma.$queryRaw`SELECT similarity('laptp','laptop') AS s`);
  await tryIt("fuzzy raw (line 59)", () => prisma.$queryRaw`
    SELECT id FROM "Product" WHERE active = true AND "deletedAt" IS NULL
      AND (similarity(name, ${"laptp"}) > 0.2 OR name ILIKE ${"%laptp%"})
    LIMIT 5
  `);
}
main().finally(() => prisma.$disconnect());
