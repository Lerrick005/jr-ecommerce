import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatKes } from "@/lib/money";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const sp = await searchParams;
  const statusFilter = sp.status;
  const query = sp.q?.trim();

  const where: any = {};
  if (statusFilter && statusFilter !== "ALL") where.status = statusFilter;
  if (query) {
    where.OR = [
      { orderNumber: { contains: query, mode: "insensitive" } },
      { customerEmail: { contains: query, mode: "insensitive" } },
      { customerName: { contains: query, mode: "insensitive" } }
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100
  });

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-line pb-8">
        <div>
          <p className="jr-eyebrow text-gold">Management</p>
          <h1 className="jr-heading-lg mt-2 text-espresso">Orders</h1>
        </div>
      </div>

      <form className="flex flex-col sm:flex-row gap-4 items-end max-w-4xl">
        <div className="flex-1 w-full">
          <label className="jr-eyebrow text-muted mb-2 block">Search</label>
          <input name="q" defaultValue={query ?? ""} placeholder="Order #, Name, or Email" className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors placeholder:text-muted/50" />
        </div>
        <div className="w-full sm:w-64">
          <label className="jr-eyebrow text-muted mb-2 block">Status</label>
          <select name="status" defaultValue={statusFilter ?? "ALL"} className="w-full bg-transparent border-0 border-b border-espresso/30 px-0 py-3 text-sm text-espresso focus:ring-0 focus:border-espresso transition-colors cursor-pointer">
            {["ALL", "PENDING_PAYMENT", "PAID", "IN_PREPARATION", "SHIPPED", "DELIVERED", "CANCELLED", "FAILED"].map((s) => (
              <option key={s} value={s}>{s.replace("_", " ")}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="bg-espresso text-ivory px-8 py-3 text-[11px] uppercase tracking-[0.15em] hover:bg-gold transition-colors h-[46px]">
          Filter
        </button>
      </form>

      <div className="border-t border-line">
        {orders.length === 0 ? (
          <p className="py-12 text-sm text-center text-muted">No orders match your filter.</p>
        ) : (
          <div className="overflow-x-auto pb-4">
            <table className="w-full min-w-[700px] text-sm text-left">
              <thead className="border-b border-line text-[10px] uppercase tracking-[0.15em] text-muted">
                <tr>
                  <th className="py-4 pr-4 font-normal">Order</th>
                  <th className="py-4 pr-4 font-normal">Customer</th>
                  <th className="py-4 pr-4 font-normal">Total</th>
                  <th className="py-4 pr-4 font-normal">Status</th>
                  <th className="py-4 font-normal text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F0ECE4] transition-colors group">
                    <td className="py-5 pr-4">
                      <Link href={"/admin/orders/" + o.orderNumber} className="font-display text-base text-espresso hover:text-gold transition-colors">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="py-5 pr-4">
                      <p className="text-espresso">{o.customerName}</p>
                      <p className="text-[11px] text-muted mt-0.5">{o.customerEmail}</p>
                    </td>
                    <td className="py-5 pr-4 tabular-nums text-espresso">{formatKes(o.totalCents)}</td>
                    <td className="py-5 pr-4">
                      <span className="inline-block border border-line bg-surface px-3 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-espresso">
                        {o.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-5 text-[11px] text-muted text-right">
                      {new Intl.DateTimeFormat("en-KE", { dateStyle: "medium" }).format(o.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}