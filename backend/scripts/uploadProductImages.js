import "dotenv/config";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { PutObjectCommand } from "@aws-sdk/client-s3";

import s3Client from "../config/s3.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATASET_DIR = path.resolve(__dirname, "../NovaCart_dataset");

const INPUT_FILE = path.join(DATASET_DIR, "products.json");
const OUTPUT_FILE = path.join(DATASET_DIR, "products_with_urls.json");

const BUCKET_NAME = process.env.AWS_BUCKET_NAME;
const CLOUDFRONT_URL = process.env.CLOUDFRONT_URL?.replace(/\/+$/, "");

const CONTENT_TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

const uploadImage = async (imagePath, product, index) => {
  const absolutePath = path.resolve(DATASET_DIR, imagePath);

  // Prevent paths from accessing files outside the dataset folder
  const relativePath = path.relative(DATASET_DIR, absolutePath);

  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    throw new Error(`Invalid image path: ${imagePath}`);
  }

  const fileBuffer = await fs.readFile(absolutePath);

  const extension = path.extname(absolutePath).toLowerCase();
  const contentType = CONTENT_TYPES[extension];

  if (!contentType) {
    throw new Error(`Unsupported image format: ${imagePath}`);
  }

  const category = product.category.toLowerCase();

  // Stable object keys allow safe re-running of this script
  const objectKey = `products/${category}/${product.id}/${path.basename(imagePath)}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: objectKey,
    Body: fileBuffer,
    ContentType: contentType,
    CacheControl: "public, max-age=31536000, immutable",
  });

  await s3Client.send(command);

  const imageUrl = `${CLOUDFRONT_URL}/${objectKey}`;

  console.log(`Uploaded: ${imagePath}`);

  return {
    original_filename: path.basename(imagePath),
    object_key: objectKey,
    content_type: contentType,
    file_size: fileBuffer.length,
    image_url: imageUrl,
    is_primary: index === 0,
  };
};

const main = async () => {
  try {
    if (!BUCKET_NAME || !CLOUDFRONT_URL) {
      throw new Error("Missing AWS bucket or CloudFront configuration");
    }

    const fileData = await fs.readFile(INPUT_FILE, "utf-8");

    const products = JSON.parse(fileData);

    for (const product of products) {
      console.log(`\nUploading images for: ${product.name}`);

      if (!Array.isArray(product.images) || product.images.length === 0) {
        throw new Error(`No images found for product ID ${product.id}`);
      }

      const uploadedImages = [];

      for (const [index, imagePath] of product.images.entries()) {
        const image = await uploadImage(imagePath, product, index);

        uploadedImages.push(image);
      }

      // Replace local image paths with uploaded image metadata
      product.images = uploadedImages;

      // First image becomes the thumbnail
      product.thumbnail = uploadedImages[0].image_url;
    }

    await fs.writeFile(OUTPUT_FILE, JSON.stringify(products, null, 2), "utf-8");

    console.log("\nAll images uploaded successfully!");
    console.log(`Updated JSON saved at: ${OUTPUT_FILE}`);
  } catch (error) {
    console.error("\nUpload failed:", error.message);
    process.exitCode = 1;
  }
};

main();
