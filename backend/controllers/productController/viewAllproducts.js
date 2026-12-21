import pool from "../../config/db.js";

const viewAllProducts = async (req, res) => {
  const search = req.query.search?.trim() || "";

  try {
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
               p.name ilike $1
               or p.descr ilike $1
            order by p.id desc`,
      [`%${search || ""}%`],
    );
    return res.status(200).json({
      message: "Products fetched successfully",
      products: productResult.rows,
    });
  } catch (error) {
    console.error("view products error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export default viewAllProducts;
