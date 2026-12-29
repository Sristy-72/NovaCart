import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import products from "@/lib/products.json";

export default async function Checkout({ searchParams }: PageProps<"/checkout">) {
  const { product } = await searchParams;
  const item = products.find(p => String(p.id) === product && p.stock > 0);
  if (!item) notFound();

  return (
    <section className="mx-auto w-full max-w-xl space-y-6 py-8">
      <h1 className="text-3xl font-bold">Review your order</h1>
      <div className="flex items-center gap-4 rounded-xl border p-4">
        <Image src={item.imageUrls[0]} alt="" width={100} height={100} />
        <div>
          <h2 className="font-semibold">{item.name}</h2>
          <p>Quantity 1</p>
          <strong>{item.price.toLocaleString("en-IN", { style: "currency", currency: item.currency })}</strong>
        </div>
      </div>
      <p>Checkout is unavailable. No order has been placed.</p>
      <Link className="underline" href={`/products/${item.id}`}>Back to product</Link>
    </section>
  );
}
