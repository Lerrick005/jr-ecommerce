"use client";

import { useRouter, usePathname } from "next/navigation";

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" }
];

export function CategorySortSelect({ currentSort }: { currentSort: string }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <select
      value={currentSort}
      onChange={(e) => {
        const params = new URLSearchParams(window.location.search);
        if (e.target.value === "newest") {
          params.delete("sort");
        } else {
          params.set("sort", e.target.value);
        }
        router.push(pathname + (params.toString() ? "?" + params.toString() : ""));
      }}
      className="border border-line bg-white px-3 py-1.5 text-xs font-medium focus:border-gold focus:outline-none"
    >
      {SORTS.map((s) => (
        <option key={s.value} value={s.value}>{s.label}</option>
      ))}
    </select>
  );
}