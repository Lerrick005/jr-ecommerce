import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatKes } from "@/lib/money";
import { AdminDashboardCharts } from "@/components/admin/AdminDashboardCharts";
import { AdminStatusPieChart } from "@/components/admin/AdminStatusPieChart";

export default async function AdminDashboard() {
  const [orderCount, productCount, customerCount, revenue, recentOrders, statusGroups, recentProducts] = await Promise.all([
    prisma.order.count({ where: { status: { not: "FAILED" } } }),
    prisma.product.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "IN_PREPARATION", "SHIPPED", "DELIVERED"] } },
      _sum: { totalCents: true }
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 4,
      select: { id: true, orderNumber: true, customerName: true, totalCents: true, status: true, createdAt: true }
    }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      take: 4,
      where: { deletedAt: null },
      include: { images: { take: 1 }, category: true }
    })
  ]);

  const paidOrders = await prisma.order.findMany({
    where: { status: { in: ["PAID", "IN_PREPARATION", "SHIPPED", "DELIVERED"] } },
    select: { createdAt: true, totalCents: true }
  });

  const totalRevenueCents = revenue._sum.totalCents ?? 0;
  const aov = orderCount > 0 ? totalRevenueCents / orderCount : 0;

  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split("T")[0];
  });

  const chartData = last7Days.map((date, index) => {
    const dayTotal = paidOrders
      .filter(o => o.createdAt.toISOString().split("T")[0] === date)
      .reduce((sum, o) => sum + o.totalCents, 0) / 100;
    const windowStart = Math.max(0, index - 3);
    const windowEnd = Math.min(6, index + 3);
    const windowOrders = paidOrders.filter(o => {
      const d = o.createdAt.toISOString().split("T")[0];
      return d >= last7Days[windowStart] && d <= last7Days[windowEnd];
    });
    const windowRevenue = windowOrders.reduce((sum, o) => sum + o.totalCents, 0) / 100;
    const movingAverage = windowRevenue / (windowEnd - windowStart + 1);
    return { date: new Date(date).toLocaleDateString("en-KE", { weekday: "short" }), revenue: dayTotal, movingAverage: movingAverage };
  });

  const pieData = statusGroups.map((g) => ({ name: g.status, value: g._count }));

  const stats = [
    { label: "Total Revenue", value: formatKes(totalRevenueCents), color: "text-emerald-700" },
    { label: "Avg Order Value", value: formatKes(aov), color: "text-espresso" },
    { label: "Total Orders", value: orderCount.toString(), color: "text-espresso" },
    { label: "Customers", value: customerCount.toString(), color: "text-espresso" }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-10">

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-line pb-8">
        <div>
          <p className="jr-eyebrow text-gold">Overview</p>
          <h1 className="jr-heading-lg mt-2 text-espresso">Dashboard</h1>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/products/new" className="border border-espresso text-espresso px-6 py-3 text-[11px] uppercase tracking-[0.15em] hover:bg-espresso hover:text-ivory transition-colors">
            + Add Product
          </Link>
          <Link href="/admin/orders" className="bg-espresso text-ivory px-6 py-3 text-[11px] uppercase tracking-[0.15em] hover:bg-gold transition-colors">
            View Orders
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s) => (
          <div key={s.label} className="border border-line p-6 bg-surface">
            <p className="text-[11px] uppercase tracking-[0.15em] text-muted">{s.label}</p>
            <p className={"mt-4 font-display text-2xl tabular-nums " + s.color}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 border border-line bg-surface p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-[11px] uppercase tracking-[0.15em] text-espresso font-medium">Revenue & Trend</h2>
            <span className="text-[10px] text-muted uppercase tracking-[0.1em]">Bars: Daily | Line: 7-Day MA</span>
          </div>
          <AdminDashboardCharts data={chartData} />
        </div>

        <div className="border border-line bg-surface p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-[11px] uppercase tracking-[0.15em] text-espresso font-medium">Order Status</h2>
          </div>
          <AdminStatusPieChart data={pieData} />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="border border-line bg-surface p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-[11px] uppercase tracking-[0.15em] text-espresso font-medium">Recent Orders</h2>
            <Link href="/admin/orders" className="text-[11px] uppercase tracking-[0.15em] text-muted hover:text-espresso transition-colors">View All</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-muted">No orders yet.</p>
          ) : (
            <div className="space-y-6">
              {recentOrders.map((o) => (
                <Link key={o.id} href={"/admin/orders/" + o.orderNumber} className="flex items-center justify-between border-b border-line pb-4 last:border-0 group">
                  <div>
                    <p className="text-sm text-espresso group-hover:text-gold transition-colors">{o.customerName}</p>
                    <p className="text-[11px] text-muted mt-1 uppercase tracking-wider">{o.orderNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm tabular-nums text-emerald-700 font-medium">{formatKes(o.totalCents)}</p>
                    <p className="text-[10px] uppercase tracking-[0.15em] text-gold mt-1">{o.status.replace("_", " ")}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* New Arrivals */}
        <div className="border border-line bg-surface p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-[11px] uppercase tracking-[0.15em] text-espresso font-medium">Recently Added Products</h2>
            <Link href="/admin/products" className="text-[11px] uppercase tracking-[0.15em] text-muted hover:text-espresso transition-colors">View All</Link>
          </div>
          {recentProducts.length === 0 ? (
            <p className="text-sm text-muted">No products yet.</p>
          ) : (
            <div className="space-y-6">
              {recentProducts.map((p) => (
                <Link key={p.id} href={"/admin/products/" + p.id} className="flex items-center gap-4 border-b border-line pb-4 last:border-0 group">
                  <div className="relative w-12 h-16 flex-shrink-0 bg-[#F0ECE4] overflow-hidden">
                    {p.images[0] ? (
                      <img src={p.images[0].url} alt={p.name} className="w-full h-full object-contain p-1" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[9px] text-muted">No Img</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-espresso truncate group-hover:text-gold transition-colors">{p.name}</p>
                    <p className="text-[10px] text-muted uppercase tracking-wider mt-1">{p.category.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm tabular-nums text-espresso">{formatKes(p.basePriceCents)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}