import pool from "../config/db.js";

// this is for viewing the order by user
const viewOrder = async (req, res) => {
  const user_id = req.user.id;
  try {
    const orders = await pool.query(
      `
        select * from orders where user_id= $1
        order by created_at desc;
        `,
      [user_id],
    );
    if (orders.rows.length === 0) {
      return res.status(404).json({
        message: "no order found for particular user",
      });
    }

    return res.status(200).json({
      message: `orders for user_id ${user_id}`,
      result: orders.rows,
    });
  } catch (error) {
    console.log(" view order error:", error);
    return res.status(500).json({
      message: " internal server error",
    });
  }
};
const viewParticularOrder = async (req, res) => {
  const user_id = req.user.id;
  const { order_id } = req.params;
  try {
    const result = await pool.query(
      `
    select * from orders 
    where user_id = $1 and id = $2
    `,
      [user_id, order_id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "no order found for particular user",
      });
    }
    return res.status(200).json({
      message: " successfully fetched order",
      result: result.rows[0],
    });
  } catch (error) {
    console.log(" fetch particular order error:", error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};
const getAllOrder = async (req, res) => {
  try {
    const result = await pool.query(`
       select * from orders
       order by created_at desc
      `);
    return res.status(200).json({
      message: " successfully fetched all orders",
      result: result.rows,
    });
  } catch (error) {
    console.log("fetching all order error:", error);
    return res.status(500).json({
      message: " internal server error",
    });
  }
};
export default { viewOrder, viewParticularOrder, getAllOrder };
