import crypto from "node:crypto";
import razorpayInstance from "../config/razorpay.js";
import pool from "../config/db.js";

const razorpay = razorpayInstance();

// 1. CREATE RAZORPAY ORDER

const paymentController = async (req, res) => {
  const user_id = req.user.id;
  const { order_id } = req.body;

  try {
    // Fetch NovaCart order
    const result = await pool.query(
      `SELECT id, total
       FROM orders
       WHERE id = $1
       AND user_id = $2
       AND payment_status = 'PENDING'`,
      [order_id, user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found",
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
       AND user_id = $2`,
      [razorpay_order_id, user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found",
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

    // Update novacart order
    const updateResult = await client.query(
      `UPDATE orders
       SET payment_status = 'PAID',
           order_status = 'CONFIRMED'
       WHERE id = $1
       AND user_id = $2
       AND razorpay_order_id = $3
       AND payment_status = 'PENDING'
       RETURNING id`,
      [shopOrder.id, user_id, razorpay_order_id],
    );

    if (updateResult.rowCount === 0) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        message: "Order status has changed. Please check payment status.",
      });
    }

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
  paymentController,
  verifySignature,
};
