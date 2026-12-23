import "dotenv/config";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import pool from "../config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRODUCTS_FILE = path.resolve(
  __dirname,
  "../NovaCart_dataset/products_with_urls.json",
);

const seedProducts = async () => {
  const client = await pool.connect();

  try {
    const fileData = await fs.readFile(PRODUCTS_FILE, "utf-8");
    const products = JSON.parse(fileData);

    await client.query("BEGIN");

    const categoryResult = await client.query(
      "SELECT c_id, name FROM category",
    );

    const categoryMap = new Map(
      categoryResult.rows.map((category) => [
        category.name.toLowerCase(),
        category.c_id,
      ]),
    );

    for (const product of products) {
      const catId = categoryMap.get(product.category.toLowerCase());

      if (!catId) {
        throw new Error(`Category not found: ${product.category}`);
      }

      // Insert or update product
      await client.query(
        `INSERT INTO products
        (id, name, descr, price, stock, cat_id)
         OVERRIDING SYSTEM VALUE
          VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id)
         DO UPDATE SET
           name = EXCLUDED.name,
           descr = EXCLUDED.descr,
           price = EXCLUDED.price,
           stock = EXCLUDED.stock,
           cat_id = EXCLUDED.cat_id`,
        [
          product.id,
          product.name,
          product.description,
          product.price,
          product.stock,
          catId,
        ],
      );

      // Remove previously seeded images for this product
      await client.query("DELETE FROM product_images WHERE product_id = $1", [
        product.id,
      ]);

      // Insert product images
      for (const image of product.images) {
        await client.query(
          `INSERT INTO product_images
            (
              product_id,
              object_key,
              original_filename,
              content_type,
              file_size,
              is_primary,
              image_url
            )
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            product.id,
            image.object_key,
            image.original_filename,
            image.content_type,
            image.file_size,
            image.is_primary,
            image.image_url,
          ],
        );
      }

      console.log(
        `Seeded ${product.name} with ${product.images.length} images`,
      );
    }
    await client.query(`
     SELECT setval(
    pg_get_serial_sequence('products', 'id'),
    COALESCE((SELECT MAX(id) FROM products), 1),
    EXISTS (SELECT 1 FROM products)
  )
`);

    await client.query("COMMIT");

    console.log(
      `Successfully seeded ${products.length} products and their images!`,
    );
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
};

seedProducts();
