import pool from "../../config/db.js";

const viewAllProducts = async (req, res) => {
  const search = req.query.search?.trim() || "";
  const { minPrice, maxPrice, sort, category } = req.query;
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);

  try {
    const min = minPrice === undefined ? null : Number(minPrice);
    const max = maxPrice === undefined ? null : Number(maxPrice);

    // min and max price validation
    if (
      (minPrice !== undefined && minPrice.trim() === "") ||
      (maxPrice !== undefined && maxPrice.trim() === "") ||
      (min !== null && (!Number.isFinite(min) || min < 0)) ||
      (max !== null && (!Number.isFinite(max) || max < 0)) ||
      (min !== null && max !== null && min > max)
    ) {
      return res.status(400).json({
        message: "Invalid price range",
      });
    }

    // offset calculation after page and limit validation
    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters",
      });
    }

    const offset = (page - 1) * limit;

    // validate category and sorting

    const categoryId = category === undefined ? null : Number(category);

    if (
      categoryId !== null &&
      (!Number.isInteger(categoryId) || categoryId <= 0)
    ) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    if (sort && !["price_asc", "price_desc"].includes(sort)) {
      return res.status(400).json({
        message: "Invalid sort option",
      });
    }

    let orderBy = "p.id DESC";

    if (sort === "price_asc") {
      orderBy = "p.price ASC, p.id DESC";
    } else if (sort === "price_desc") {
      orderBy = "p.price DESC, p.id DESC";
    }
    const productResult = await pool.query(
      `
            select 
            p.id, p.name,
            p.descr,
            p.price, p.stock,
            c.name as category_name
            from products p
            join category c on p.cat_id =c.c_id
            where 
              ( p.name ilike $1
               or p.descr ilike $1)
               and ( $2::int is null or p.cat_id=$2)
                AND ($3::NUMERIC IS NULL OR p.price >= $3)
                AND ($4::NUMERIC IS NULL OR p.price <= $4)  
            order by ${orderBy}
            limit $5
            offset $6
            `,
      [`%${search}%`, categoryId, min, max, limit, offset],
    );

    const countResult = await pool.query(
      `
       SELECT COUNT(*) AS total
       FROM products p
        WHERE
       (p.name ILIKE $1 OR p.descr ILIKE $1)
       AND ($2::INT IS NULL OR p.cat_id = $2)
       AND ($3::NUMERIC IS NULL OR p.price >= $3)
       AND ($4::NUMERIC IS NULL OR p.price <= $4)
       `,
      [`%${search}%`, categoryId, min, max],
    );

    const totalProducts = Number(countResult.rows[0].total);
    const totalPages = Math.ceil(totalProducts / limit);

    return res.status(200).json({
      message: "Products fetched successfully",
      products: productResult.rows,
      pagination: {
        currentPage: page,
        limit,
        totalProducts,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("view products error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export default viewAllProducts;
