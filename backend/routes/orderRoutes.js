import express from "express";
import auth from "../middleware/auth.js";
import placeOrder from "../controllers/placeOrder.js";
import paymentControllers from "../controllers/paymentController.js";
import viewOrders from "../controllers/viewOrders.js";
import adminMiddleware from "../middleware/admin.js";

const Router = express.Router();

Router.post("/placeOrder", auth, placeOrder);
Router.post("/createOrder", auth, paymentControllers.paymentController);
Router.post("/verify", auth, paymentControllers.verifySignature);
Router.get("/viewMyOrder", auth, viewOrders.viewOrder);
Router.get("/getAllOrder", auth, adminMiddleware, viewOrders.getAllOrder);
Router.get("/:order_id", auth, viewOrders.viewParticularOrder);

export default Router;
