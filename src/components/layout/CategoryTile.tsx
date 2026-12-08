import Link from "next/link";
import Image from "next/image";

export function CategoryTile({ slug, name }: { slug: string; name: string }) {
  const imageUrl = `/images/products/category-${slug}.svg`;

  return (
    <Link href={`/shop/${slug}`} className="group block">
      <div className="relative aspect-portrait overflow-hidden bg-[#F0ECE4]">
        <Image
          src={imageUrl}
          alt={name}
          fill
          sizes="(max-width: 640px) 33vw, (max-width: 1024px) 20vw, 15vw"
          className="object-contain p-2 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          unoptimized
        />
      </div>
      <p className="mt-4 text-center text-[12px] uppercase tracking-[0.15em] text-espresso transition-colors group-hover:text-gold">
        {name}
      </p>
    </Link>
  );
}