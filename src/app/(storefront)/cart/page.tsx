import Link from "next/link";
import { loadCartForViewer } from "@/server/services/cart.service";
import { formatKes } from "@/lib/money";
import { CartLineRow } from "@/components/bag/CartLineRow";

export default async function CartPage() {
  const cart = await loadCartForViewer(); 
  if (cart.lines.length === 0) {
    return (
      <div className="jr-container py-24 text-center">
        <h1 className="jr-heading-lg">Your bag is empty</h1>
        <p className="mt-3 text-sm text-muted max-w-sm mx-auto">Browse the collection and add something you love.</p>
        <Link href="/shop" className="mt-8 inline-flex bg-espresso text-ivory px-8 py-4 text-[12px] uppercase tracking-[0.15em] hover:bg-gold transition-colors">Continue shopping</Link>
      </div>
    );
  }
  return (
    <div className="bg-ivory min-h-screen">
      <div className="jr-container py-12 lg:py-20">
        <p className="jr-eyebrow text-gold">Shopping bag</p>
        <h1 className="jr-heading-lg mt-2">Your bag</h1>
        <p className="mt-2 text-sm text-muted">{cart.itemCount} item{cart.itemCount === 1 ? "" : "s"}</p>
        <div className="mt-10 grid gap-12 md:grid-cols-12 lg:gap-16">
          <div className="md:col-span-8">
            <ul className="border-t border-line">
              {cart.lines.map((line) => (<CartLineRow key={line.id} line={line} />))}
            </ul>
          </div>
          <aside className="md:col-span-4 h-fit">
            <div className="border-t border-espresso pt-6">
              <p className="jr-eyebrow text-espresso">Order Summary</p>
              <div className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="tabular-nums">{formatKes(cart.subtotalCents)}</span>
                </div>
                <div className="flex justify-between text-xs text-muted">
                  <span>Delivery</span>
                  <span>Calculated at checkout</span>
                </div>
                <div className="flex justify-between border-t border-line pt-4 text-base font-medium">
                  <span>Total</span>
                  <span className="tabular-nums">{formatKes(cart.subtotalCents)}</span>
                </div>
              </div>
              <Link href="/checkout" className="mt-8 block w-full bg-espresso text-ivory py-4 text-center text-[12px] uppercase tracking-[0.15em] hover:bg-gold transition-colors">Proceed to checkout</Link>
              <Link href="/shop" className="mt-4 block text-center text-[11px] uppercase tracking-[0.15em] text-muted hover:text-espresso transition-colors">Continue shopping</Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}