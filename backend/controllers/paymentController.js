import crypto from "node:crypto";
import razorpayInstance from "../config/razorpay.js";
import pool from "../config/db.js";

const razorpay = razorpayInstance();

// 1. CREATE RAZORPAY ORDER

const createOrder = async (req, res) => {
  const user_id = req.user.id;
  const { order_id } = req.body;

  try {
    // Fetch NovaCart order
    const result = await pool.query(
      `SELECT id, total
       FROM orders
       WHERE id = $1
       AND user_id = $2
       AND payment_status = 'PENDING'
       and payment_method= 'ONLINE' `,
      [order_id, user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found or cod order",
      });
    }

    // Calculate amount using database value
    const amount = Number(result.rows[0].total);

    const options = {
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `order_${order_id}`,
    };

    // Create Razorpay order
    const order = await razorpay.orders.create(options);

    // Save Razorpay order ID against Novacart order
    const updateResult = await pool.query(
      `UPDATE orders
       SET razorpay_order_id = $1
       WHERE id = $2
       AND user_id = $3
       AND payment_status = 'PENDING'
       RETURNING id`,
      [order.id, order_id, user_id],
    );

    if (updateResult.rowCount === 0) {
      return res.status(400).json({
        message: "Unable to link Razorpay order",
      });
    }

    return res.status(200).json(order);
  } catch (error) {
    console.error("Create Razorpay order error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// 2. VERIFY RAZORPAY PAYMENT

const verifySignature = async (req, res) => {
  const user_id = req.user.id;

  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } =
    req.body;

  const client = await pool.connect();

  try {
    // Basic input validation
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return res.status(400).json({
        message: "Missing payment details",
      });
    }

    // Find Novacart order using Razorpay order ID
    const result = await pool.query(
      `SELECT id, total, payment_status
       FROM orders
       WHERE razorpay_order_id = $1
       AND user_id = $2
       AND payment_method= 'ONLINE'
       `,
      [razorpay_order_id, user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found or cod order",
      });
    }

    const shopOrder = result.rows[0];

    // Check if already paid (duplicate callback)
    if (shopOrder.payment_status === "PAID") {
      return res.status(200).json({
        message: "Payment already verified",
      });
    }

    // Generate expected signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature != razorpay_signature) {
      return res.status(400).json({
        message: "Invalid payment signature",
      });
    }

    // Fetch actual payment details from Razorpay
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    // Expected amount in paise
    const expectedAmount = Math.round(Number(shopOrder.total) * 100);

    // Verify actual payment details
    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== expectedAmount ||
      payment.currency !== "INR" ||
      payment.status !== "captured"
    ) {
      return res.status(400).json({
        message: "Payment verification failed",
      });
    }

    // Start database transaction
    await client.query("BEGIN");

    // Lock and recheck order status
    const lockedOrder = await client.query(
      `
     SELECT id, payment_status
     FROM orders
     WHERE id = $1
     AND user_id = $2
     AND razorpay_order_id = $3
     FOR UPDATE
     `,
      [shopOrder.id, user_id, razorpay_order_id],
    );

    if (
      lockedOrder.rows.length === 0 ||
      lockedOrder.rows[0].payment_status !== "PENDING"
    ) {
      throw new Error("Order is no longer pending");
    }

    // Fetch ordered products
    const orderItems = await client.query(
      `
      SELECT product_id, quantity
      FROM order_items
      WHERE order_id = $1
      ORDER BY product_id
     `,
      [shopOrder.id],
    );

    // Lock cart and product rows
    const ids = orderItems.rows.map((item) => item.product_id);

    const lockedProducts = await client.query(
      `
  SELECT products.id, products.stock,
         cart_items.quantity AS cart_quantity
  FROM products
  JOIN cart_items
    ON cart_items.product_id = products.id
  WHERE cart_items.user_id = $1
    AND products.id = ANY($2::int[])
  ORDER BY products.id
  FOR UPDATE OF products, cart_items
  `,
      [user_id, ids],
    );

    if (lockedProducts.rows.length !== orderItems.rows.length) {
      throw new Error("Some cart items are missing");
    }

    // Deduct stock and update cart
    for (const item of orderItems.rows) {
      const product = lockedProducts.rows.find((p) => p.id === item.product_id);

      if (
        !product ||
        product.stock < item.quantity ||
        product.cart_quantity < item.quantity
      ) {
        throw new Error("Insufficient stock or cart quantity changed");
      }

      // Deduct stock
      const stockUpdate = await client.query(
        `
    UPDATE products
    SET stock = stock - $1
    WHERE id = $2 AND stock >= $1
    RETURNING id
    `,
        [item.quantity, item.product_id],
      );

      if (stockUpdate.rows.length === 0) {
        throw new Error("Stock update failed");
      }

      // Update cart quantity
      const cartUpdate = await client.query(
        `
    UPDATE cart_items
    SET quantity = quantity - $1
    WHERE user_id = $2
      AND product_id = $3
      AND quantity >= $1
    RETURNING product_id
    `,
        [item.quantity, user_id, item.product_id],
      );

      if (cartUpdate.rows.length === 0) {
        throw new Error("Cart update failed");
      }

      // Remove cart item if quantity becomes zero
      await client.query(
        `
      DELETE FROM cart_items
      WHERE user_id = $1
      AND product_id = $2
      AND quantity = 0
    `,
        [user_id, item.product_id],
      );
    }

    // Mark order as paid and confirmed
    await client.query(
      `
     UPDATE orders
     SET payment_status = 'PAID',
     order_status = 'CONFIRMED'
     WHERE id = $1
  `,
      [shopOrder.id],
    );

    await client.query("COMMIT");

    return res.status(200).json({
      message: "Payment verified successfully",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Payment verification error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  } finally {
    client.release();
  }
};

export default {
  createOrder,
  verifySignature,
};
