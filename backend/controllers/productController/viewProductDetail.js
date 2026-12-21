import pool from "../../config/db.js";
const viewProductDetail = async (req, res) => {
  const { product_id } = req.params;

  try {
    if (!Number.isInteger(Number(product_id)) || Number(product_id) <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }
    const productDetail = await pool.query(
      `SELECT
        p.id,
        p.name,
        p.price,
        p.descr,
        p.stock,
        c.c_id,
        c.name AS category_name,
        COALESCE(
          json_agg(
            json_build_object(
              'id', pi.id,
              'image_url', pi.image_url,
              'object_key', pi.object_key,
              'is_primary', pi.is_primary
            )
               ORDER BY pi.is_primary DESC, pi.id ASC
          ) FILTER (WHERE pi.id IS NOT NULL),
          '[]'
        ) AS images

      FROM products p

      JOIN category c
        ON p.cat_id = c.c_id

      LEFT JOIN product_images pi
        ON p.id = pi.product_id

      WHERE p.id = $1

      GROUP BY p.id, c.c_id`,
      [product_id],
    );

    if (productDetail.rows.length === 0) {
      return res.status(404).json({
        message: ` object with ${product_id} could  not be found `,
      });
    }

    return res.status(200).json({
      message: " products details fetched successfully",
      product: productDetail.rows[0],
    });
  } catch (error) {
    console.error("view product details error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export default viewProductDetail;
