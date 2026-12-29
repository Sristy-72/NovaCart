"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { categories } from "@/lib/categories";

export default function SearchBar() {
  const params = useSearchParams();
  return (
    <form
      key={params.toString()}
      action="/products"
      role="search"
      className="order-last flex h-10 w-full overflow-hidden rounded-md border text-sm lg:order-none lg:max-w-lg"
    >
      <select
        name="category"
        aria-label="Search category"
        defaultValue={params.get("category") || ""}
        className="w-24 border-r bg-background px-2 sm:w-32"
      >
        <option value="">All</option>
        {categories.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
      <input
        type="search"
        name="q"
        aria-label="Search products"
        placeholder="Search products..."
        defaultValue={params.get("q") || ""}
        className="min-w-0 flex-1 px-3"
      />
      <button
        aria-label="Search"
        className="cursor-pointer bg-primary px-4 text-primary-foreground"
      >
        <Search size={18} />
      </button>
    </form>
  );
}
