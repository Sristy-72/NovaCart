import express from "express";
import auth from "../middleware/auth.js";
import placeOrder from "../controllers/placeOrder.js";
import paymentControllers from "../controllers/paymentController.js";

const Router = express.Router();

Router.post("/placeOrder", auth, placeOrder);
Router.post("/createOrder", auth, paymentControllers.paymentController);
Router.post("/verify", auth, paymentControllers.verifySignature);

export default Router;
