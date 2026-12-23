import { readFile, writeFile } from "node:fs/promises";

const source = new URL("../NovaCart_dataset/products_with_urls.json", import.meta.url);
const target = new URL("../../frontend/src/lib/products.json", import.meta.url);
const products = JSON.parse(await readFile(source, "utf8"));

const catalog = products.map(({ id, name, category, price, currency, description, stock, images }) => {
  const image = images.find(item => item.is_primary) ?? images[0];
  if (!image?.image_url) throw new Error(`Missing image for product ${id}`);
  const imageUrls = [image, ...images.filter(item => item !== image)].map(item => item.image_url);
  return { id, name, category, price, currency, description, stock, imageUrls };
});

await writeFile(target, JSON.stringify(catalog, null, 2) + "\n");
