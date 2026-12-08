const ITEMS = ["New arrivals", "Free delivery over KSh 5,000", "M-Pesa", "Card", "Cash on delivery", "Made in Kenya", "7-day returns"];

export function MarqueeStrip() {
  const row = (
    <>
      {ITEMS.map((item, i) => (
        <span key={i} className="mx-6 inline-flex items-center">
          {item}
          <span className="ml-6 text-gold">•</span>
        </span>
      ))}
    </>
  );

  return (
    <div className="overflow-hidden bg-espresso py-3">
      <div className="animate-marquee flex whitespace-nowrap text-[11px] uppercase tracking-[0.2em] text-ivory">
        <div className="flex shrink-0">{row}</div>
        <div className="flex shrink-0" aria-hidden="true">{row}</div>
      </div>
    </div>
  );
}