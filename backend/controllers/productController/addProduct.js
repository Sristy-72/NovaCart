import pool from "../../config/db.js";
import s3Client from "../../config/db.js";
import { HeadObjectCommand } from "@aws-sdk/client-s3";

const addProduct = async (req, res) => {
  const { name, descr, price, stock, cat_id, imageName, originalFilename } =
    req.body;

  let client;

  try {
    // 1. Validate required product details
    if (
      !name?.trim() ||
      price == null ||
      stock == null ||
      !cat_id ||
      !imageName
    ) {
      return res.status(400).json({
        message: "Please provide all required product details",
      });
    }

    // 2. Validate product values
    const productPrice = Number(price);
    const productStock = Number(stock);
    const categoryId = Number(cat_id);

    if (
      !Number.isFinite(productPrice) ||
      productPrice < 0 ||
      !Number.isInteger(productStock) ||
      productStock < 0 ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid price, stock or category",
      });
    }

    // 3. Validate S3 object key
    if (
      typeof imageName !== "string" ||
      !imageName.startsWith("images/") ||
      imageName.includes("..")
    ) {
      return res.status(400).json({
        message: "Invalid image object key",
      });
    }

    // 4. Check image exists in S3
    const command = new HeadObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: imageName,
    });

    const image = await s3Client.send(command);

    // 5. Validate image size --> Empty image not allowed
    if (!image.ContentLength || image.ContentLength > 5 * 1024 * 1024) {
      return res.status(400).json({
        message: "Image must be between 1 byte and 5 MB",
      });
    }

    // 6. Validate image type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
    ];

    if (!allowedTypes.includes(image.ContentType)) {
      return res.status(400).json({
        message: "Only JPEG, PNG , SVG and WEBP images are allowed",
      });
    }

    // 7. Generate CloudFront URL
    const imageUrl = `${process.env.CLOUDFRONT_URL.replace(/\/$/, "")}/${imageName}`;

    // 8. Start PostgreSQL transaction
    client = await pool.connect();
    await client.query("BEGIN");

    // 9. Insert product
    const productResult = await client.query(
      `INSERT INTO products
       (name, descr, price, stock, cat_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name.trim(), descr || null, productPrice, productStock, categoryId],
    );

    const product = productResult.rows[0];

    // 10. Insert product image metadata
    await client.query(
      `INSERT INTO product_images
       (product_id, object_key, original_filename,
        content_type, file_size, is_primary, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        product.id,
        imageName,
        originalFilename || null,
        image.ContentType,
        image.ContentLength,
        true,
        imageUrl,
      ],
    );

    // 11. Commit transaction
    await client.query("COMMIT");

    return res.status(201).json({
      message: "Product created successfully",
      product,
      image: {
        objectKey: imageName,
        imageUrl,
        contentType: image.ContentType,
        fileSize: image.ContentLength,
      },
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.error("Product creation error:", error);

    return res.status(500).json({
      message: "Failed to create product",
      error: error.message,
    });
  } finally {
    client?.release();
  }
};

export default addProduct;
