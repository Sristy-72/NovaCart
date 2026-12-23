import Image from "next/image";
import Link from "next/link";
import type products from "@/lib/products.json";

export default function ProductGrid({ items }: { items: typeof products }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
      {items.map(product => (
        <Link href={`/products/${product.id}`} key={product.id} className="flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm">
          <div className="overflow-hidden bg-[#f7f7f7]">
            <Image src={product.imageUrls[0]} width={500} height={500}
              alt={product.name} sizes="(max-width: 767px) 50vw, 300px"
              className="aspect-square w-full object-contain transition-transform hover:scale-105" />
          </div>
          <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">{product.category}</p>
            <h2 className="text-sm font-semibold sm:text-base">{product.name}</h2>
            <strong className="mt-auto pt-2">
              {product.price.toLocaleString("en-IN", { style: "currency", currency: product.currency })}
            </strong>
          </div>
        </Link>
      ))}
    </div>
  );
}
