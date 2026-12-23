import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Carousel from "@/components/arrivals";
import ProductGrid from "@/components/product-grid";
import products from "@/lib/products.json";

export const metadata = { title: "Home" };

export default function Homepage() {
  return (
    <div className="pb-8">
      <Carousel />
      <div className="mt-9 mb-5 flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight sm:text-3xl">Newest Arrivals</h1>
        <Link href="/products" className="flex items-center gap-2 text-sm hover:underline">
          View all <ArrowRight size={16} />
        </Link>
      </div>
      <ProductGrid items={products.slice(0, 12)} />
      <Link href="/products" className="mx-auto mt-8 block w-fit rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
        View all products
      </Link>
    </div>
  );
}
