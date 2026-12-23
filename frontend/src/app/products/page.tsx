import Link from "next/link";
import ProductGrid from "@/components/product-grid";
import products from "@/lib/products.json";
import { categories } from "@/lib/categories";

export const metadata = { title: "Products" };
const pageSize = 8;
const field = "h-10 rounded-md border bg-background px-3 text-sm";

export default async function Products({ searchParams }: PageProps<"/products">) {
  const params = await searchParams;
  const read = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const q = read("q");
  const category = categories.find(name => name === read("category")) || "";
  const max = read("max");
  const sort = read("sort");
  const matches = products.filter(item =>
    (!category || item.category === category) &&
    (!max || item.price <= Number(max)) &&
    [item.name, item.category].join(" ").toLowerCase().includes(q.toLowerCase())
  );
  if (sort === "low") matches.sort((a,b) => a.price - b.price);
  if (sort === "high") matches.sort((a,b) => b.price - a.price);

  const pages = Math.ceil(matches.length / pageSize);
  const page = Math.max(1, Math.min(pages, Math.floor(Number(read("page"))) || 1));
  const start = (page - 1) * pageSize;
  return (
    <div className="py-5">
      <h1 className="text-3xl font-bold">All products</h1>
      <form key={JSON.stringify(params)} action="/products" className="my-6 flex flex-wrap items-end gap-3 text-sm">
        <label className="grid flex-auto gap-1">Search
          <input type="search" name="q" defaultValue={q} className={field} />
        </label>
        <label className="grid flex-auto gap-1">Category
          <select name="category" defaultValue={category} className={field}>
            <option value="">All categories</option>
            {categories.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="grid flex-auto gap-1">Max price (INR)
          <input type="number" min="0" step="0.01" name="max" defaultValue={max} placeholder="Any" className={field + " w-32"} />
        </label>
        <label className="grid flex-auto gap-1">Sort by
          <select className={field} name="sort" defaultValue={sort}>
            <option value="">Newest</option>
            <option value="low">Lowest price</option>
            <option value="high">Highest price</option>
          </select>
        </label>
        <button className="h-10 cursor-pointer rounded-md bg-primary px-5 text-primary-foreground">Apply filters</button>
        <Link href="/products" className="p-2 underline">Reset</Link>
      </form>
      <p className="mb-4 text-sm text-muted-foreground">
        {matches.length ? `Showing ${start+1}–${Math.min(start+pageSize, matches.length)} of ${matches.length} products` : "No products found. Try a different search or reset the filters."}
      </p>
      <ProductGrid items={matches.slice(start, start + pageSize)} />
      {pages > 1 && (
        <nav aria-label="Product pages" className="mt-8 flex flex-wrap justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map(number => (
            <Link key={number} href={{ pathname: "/products", query: { q, category, max, sort, page: number } }}
              aria-current={page === number ? "page" : undefined}
              className="grid size-10 place-items-center rounded-md border hover:underline aria-current:bg-primary aria-current:text-primary-foreground">
              {number}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
