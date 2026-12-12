import pool from "../config/db.js";
import fs from "node:fs/promises";

const seedProducts = async () => {
  const client = await pool.connect();

  try {
    const data = await fs.readFile(
      new URL("./NovaCart_dataset/products.json", import.meta.url),
      "utf-8",
    );

    const products = JSON.parse(data);

    await client.query("BEGIN");

    for (const product of products) {
      // Fetch actual category ID from database
      const category = await client.query(
        `SELECT c_id FROM category
         WHERE LOWER(name) = LOWER($1)`,
        [product.category],
      );

      if (category.rows.length === 0) {
        throw new Error(`Category not found: ${product.category}`);
      }

      const categoryId = category.rows[0].c_id;

      // Insert product
      await client.query(
        `INSERT INTO products
         (name, descr, price, stock,
          cat_id, image)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          product.name,
          product.description,
          product.price,
          product.stock,
          categoryId,
          product.image,
        ],
      );

      console.log(`Inserted: ${product.name}`);
    }

    await client.query("COMMIT");

    console.log("All products inserted successfully!");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error:", error.message);
  } finally {
    client.release();
    await pool.end();
  }
};

seedProducts();
