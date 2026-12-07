// this is for updating the status by admin of ordered product

import pool from "../config/db.js";

// this one is for confirming the order_status in the case of COD
const ConfirmOrderStatus = async (req, res) => {
  const { order_id } = req.params;

  try {
    const confirmOrder = await pool.query(
      `
            update orders 
            set order_status = 'CONFIRMED'
            where 
            id = $1
             and order_status = 'PLACED' 
             and payment_method= 'COD'
             returning id , order_status
            `,
      [order_id],
    );
    if (confirmOrder.rows.length === 0) {
      return res.status(404).json({
        message: " no cod  order available for confirmation",
        order: confirmOrder.rows[0],
      });
    }
    return res.status(200).json({
      message: "Order confirmed successfully",
      order: confirmOrder.rows[0],
    });
  } catch (error) {
    console.log(" confirm Order status error:", error);

    return res.status(500).json({
      message: " internal server error",
    });
  }
};

// cancel by admin itself not by user  if payment method is cod and order has been not cancelled by user yet
const cancelOrderStatus = async (req, res) => {
  const { order_id } = req.params;
  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    // Cancel the order
    const cancelOrder = await client.query(
      `
      UPDATE orders
      SET order_status = 'CANCELLED'
      WHERE id = $1
      AND order_status = 'PLACED'
      AND payment_method = 'COD'
      AND payment_status = 'PENDING'
      RETURNING id, order_status
      `,
      [order_id],
    );

    if (cancelOrder.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "No order found to be cancelled",
      });
    }

    // Fetch order items
    const items = await client.query(
      `
      SELECT product_id, quantity
      FROM order_items
      WHERE order_id = $1
      ORDER BY product_id
      `,
      [order_id],
    );

    // Restore stock
    for (const item of items.rows) {
      const updatedProduct = await client.query(
        `
        UPDATE products
        SET stock = stock + $1
        WHERE id = $2
        `,
        [item.quantity, item.product_id],
      );

      if (updatedProduct.rowCount === 0) {
        throw new Error("Product not found during stock restoration");
      }
    }

    await client.query("COMMIT");

    return res.status(200).json({
      message: "Order cancelled successfully",
      order: cancelOrder.rows[0],
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.log("Cancel order status error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  } finally {
    if (client) {
      client.release();
    }
  }
};

// when order is cancelled and payment was made earlier through online method
const refundInitiatedStatus = async (req, res) => {
  const { order_id } = req.params;

  try {
    const refundIntialization = await pool.query(
      `
      update orders
      set payment_status= 'REFUND_INITIATED'
      where 
      id =$1 
      and payment_status='PAID'
      and order_status='CANCELLED'
      returning id ,order_status, payment_status
      `,
      [order_id],
    );

    if (refundIntialization.rows.length === 0) {
      return res.status(404).json({
        message: " no order found for refund initialization",
      });
    }
    return res.status(200).json({
      message: " Refund initialized successfully",
      order: refundIntialization.rows[0],
    });
  } catch (error) {
    console.log(" refund initialization status error:", error);

    return res.status(500).json({
      message: " internal server error",
    });
  }
};

// when refund has been completed

const refundCompletedStatus = async (req, res) => {
  const { order_id } = req.params;

  try {
    const refundCompleted = await pool.query(
      `
      update orders
      set payment_status= 'REFUND_COMPLETED'
      where 
      id =$1 
      and payment_status='REFUND_INITIATED'
      and order_status='CANCELLED'
      returning id ,order_status, payment_status
      `,
      [order_id],
    );
    if (refundCompleted.rows.length === 0) {
      return res.status(404).json({
        message: " no order found for refund completion",
      });
    }
    return res.status(200).json({
      message: " Refund completed successfully",
      order: refundCompleted.rows[0],
    });
  } catch (error) {
    console.log(" refund completion status error:", error);

    return res.status(500).json({
      message: " internal server error",
    });
  }
};

export default {
  cancelOrderStatus,
  ConfirmOrderStatus,
  refundCompletedStatus,
  refundInitiatedStatus,
};
