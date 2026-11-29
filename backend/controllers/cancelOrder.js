// jo bhi order id rahega uska stock update karna ahi cancel order ke baad

import pool from "../config/db.js";

const cancelOrder = async (req, res) => {
  const user_id = req.user.id;
  const { order_id } = req.params;
  let client = pool.connect();
  try {
    await client.query(" BEGIN");
    const orderExist = await client.query(
      `
    select from orders 
    where id = $1 and user_id=$2
    for update 
    `,
      [order_id, user_id],
    );

    if (orderExist.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: " order not found",
      });
    }
    const order = orderExist.rows[0];

    if (!["PLACED", "CONFIRMED"].includes(order.order_status)) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        message: "Order cannot be cancelled",
      });
    }

    // Fetch order items
    const items = await client.query(
      `SELECT product_id, quantity
       FROM order_items
       WHERE order_id = $1`,
      [order_id],
    );

    //  Restore stock
    for (const item of items.rows) {
      await client.query(
        `UPDATE products
         SET stock = stock + $1
         WHERE id = $2`,
        [item.quantity, item.product_id],
      );
    }

    // Update order status
    await client.query(
      `UPDATE orders
       SET order_status = 'CANCELLED'
       WHERE id = $1`,
      [order_id],
    );

    await client.query("COMMIT");

    return res.status(200).json({
      message: "Order cancelled and stock restored successfully",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.log("Cancel order error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  } finally {
    client.release();
  }
};
export default cancelOrder;
