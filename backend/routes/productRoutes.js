import express from "express";

import auth from "../middleware/auth.js";
import adminMiddleware from "../middleware/admin.js";
import deleteProduct from "../controllers/productController/deleteProduct.js";
import addProduct from "../controllers/productController/addProduct.js";
import editProductDetails from "../controllers/productController/editProductDetails.js";
import viewProductDetail from "../controllers/productController/viewProductDetail.js";
import viewAllProducts from "../controllers/productController/viewAllproducts.js";

const Router = express.Router();

// auth for checking whether user is logged in and adminMiddelware is to check whether role of the user is admin or  not

Router.post("/addProduct", auth, adminMiddleware, addProduct);
Router.delete("/:product_id", auth, adminMiddleware, deleteProduct);
Router.patch("/:product_id", auth, adminMiddleware, editProductDetails);
Router.get("/:product_id", auth, viewProductDetail); // view product detail along with reviews
Router.get("/", auth, viewAllProducts);
// editProductDetails
// updateProductStatus

export default Router;
