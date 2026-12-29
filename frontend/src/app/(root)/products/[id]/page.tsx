import Link from "next/link";
import { notFound } from "next/navigation";
import products from "@/lib/products.json";
import Gallery from "@/components/gallery";
import { AddToCart } from "@/components/cart";

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  const product = products.find(item => String(item.id) === id);
  if (!product) notFound();
  const { name, category, price, currency, description, stock, imageUrls } = product;

  return (
    <div className="mx-auto w-full max-w-5xl py-5">
      <nav aria-label="Breadcrumb" className="mb-6 flex gap-3 text-sm text-muted-foreground">
        <Link href="/products" className="hover:underline">All products</Link>
        <span>/</span>
        <Link href={{ pathname: "/products", query: { category } }} className="hover:underline">{category}</Link>
      </nav>
      <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-16">
        <Gallery key={id} name={name} images={imageUrls} />
        <section className="space-y-5">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{name}</h1>
          <p className="text-2xl font-semibold">{price.toLocaleString("en-IN", { style: "currency", currency })}</p>
          <p className="leading-7 text-muted-foreground">{description}</p>
          {stock > 0 ? (
            <>
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">In stock</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <AddToCart id={product.id} stock={stock} />
                <Link href={`/checkout?product=${id}`} className="grid h-12 place-items-center rounded-lg bg-primary font-semibold text-primary-foreground hover:opacity-90">Buy Now</Link>
              </div>
            </>
          ) : <p>Out of stock</p>}
        </section>
      </div>
    </div>
  );
}
