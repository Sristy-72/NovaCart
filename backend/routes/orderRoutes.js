import express from "express";
import auth from "../middleware/auth.js";
import placeOrder from "../controllers/placeOrder.js";
import paymentControllers from "../controllers/paymentController.js";
import viewOrders from "../controllers/viewOrders.js";
import adminMiddleware from "../middleware/admin.js";
import cancelOrder from "../controllers/cancelOrder.js";
import updateProductStatus from "../controllers/updateProductStatus.js";

const Router = express.Router();

Router.post("/placeOrder", auth, placeOrder);
Router.post("/createOrder", auth, paymentControllers.createOrder);
Router.post("/verify", auth, paymentControllers.verifySignature);
Router.get("/viewMyOrder", auth, viewOrders.viewOrder);
Router.get("/getAllOrder", auth, adminMiddleware, viewOrders.getAllOrder);
Router.get("/:order_id", auth, viewOrders.viewParticularOrder);
Router.post("/cancelOrder/:order_id", auth, cancelOrder);
Router.patch(
  "/confirmCodOrder/:order_id",
  auth,
  adminMiddleware,
  updateProductStatus.ConfirmOrderStatus,
);
Router.patch(
  "/cancelByAdmin/:order_id",
  auth,
  adminMiddleware,
  updateProductStatus.cancelOrderStatus,
); // cancel cod order
// initiate refund
Router.patch(
  "/refundInitiated/:order_id",
  auth,
  adminMiddleware,
  updateProductStatus.refundInitiatedStatus,
);
// refund completed
Router.patch(
  "/refundCompleted/:order_id",
  auth,
  adminMiddleware,
  updateProductStatus.refundCompletedStatus,
);

export default Router;
