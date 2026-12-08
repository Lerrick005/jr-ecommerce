"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

const SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2000&auto=format&fit=crop",
    eyebrow: "The J&R Collection",
    headline: "Quiet essentials,",
    emphasis: "delivered nationwide.",
    body: "A considered selection of apparel, shoes, bags and home goods — curated for life in Kenya.",
    cta: { label: "Shop the collection", href: "/shop" },
    secondary: { label: "New in bags", href: "/shop/bags" },
  },
  {
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2000&auto=format&fit=crop",
    eyebrow: "New season",
    headline: "Just landed.",
    emphasis: "Considered pieces.",
    body: "Fresh arrivals for the weeks ahead. Limited quantities — each piece is chosen, not mass-produced.",
    cta: { label: "Shop new arrivals", href: "/shop?sort=newest" },
    secondary: { label: "Explore all", href: "/shop" },
  },
  {
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2000&auto=format&fit=crop",
    eyebrow: "The J&R story",
    headline: "Made for a life",
    emphasis: "well lived.",
    body: "Fabric-first, quietly designed, priced fairly. Every order supports independent designers across Kenya and beyond.",
    cta: { label: "Read our story", href: "/about" },
    secondary: { label: "Explore the edit", href: "/shop" },
  },
] as const;

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 6500);
    return () => clearInterval(t);
  }, [paused]);

  const active = SLIDES[index];

  return (
    <section
      className="relative w-full h-[75vh] min-h-[500px] lg:h-[85vh] lg:min-h-[600px] overflow-hidden bg-espresso"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {SLIDES.map((s, i) => (
        <div
          key={s.image}
          aria-hidden={i !== index}
          className={"absolute inset-0 transition-opacity duration-[1000ms] " + (i === index ? "opacity-100" : "opacity-0 pointer-events-none")}
        >
          <Image
            src={s.image}
            alt=""
            fill
            priority={i === 0}
            sizes="100vw"
            className={"object-cover object-center " + (i === index ? "animate-ken-burns" : "")}
          />
        </div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/30 to-transparent" />

      <div className="absolute inset-0 flex items-end">
        <div className="jr-container w-full pb-12 lg:pb-24">
          <div key={index} className="animate-slide-in max-w-3xl">
            <p className="jr-eyebrow text-ivory/80 mb-4">{active.eyebrow}</p>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl leading-[1.05] text-ivory">
              {active.headline}{" "}
              <span className="italic font-light">{active.emphasis}</span>
            </h1>
            <p className="mt-6 max-w-lg text-sm md:text-base text-ivory/80">{active.body}</p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link
                href={active.cta.href}
                className="inline-flex items-center bg-ivory text-espresso px-8 py-4 text-xs font-medium uppercase tracking-[0.15em] hover:bg-gold hover:text-ivory transition-colors"
              >
                {active.cta.label}
              </Link>
              <Link
                href={active.secondary.href}
                className="text-xs font-medium uppercase tracking-[0.15em] text-ivory underline underline-offset-8 decoration-ivory/40 hover:decoration-ivory"
              >
                {active.secondary.label}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 right-6 lg:right-12 flex gap-2 z-10">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            className={"h-1.5 transition-all duration-300 " + (i === index ? "w-10 bg-ivory" : "w-5 bg-ivory/40 hover:bg-ivory/70")}
          />
        ))}
      </div>
    </section>
  );
}