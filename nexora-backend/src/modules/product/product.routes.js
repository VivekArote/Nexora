import express from "express";
import * as ProductController from "./product.controller.js";
import { createProductSchema } from "./product.validation.js";
import validate from "../../middlewares/validate.middleware.js";
import protect from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect);


router.route("/")
.get(ProductController.handleGetProducts)
.post(validate(createProductSchema),ProductController.handleCreateProduct);

router.route("/:id")
.get(ProductController.handleGetProductByid)
.put(ProductController.handleUpdateProduct)
.delete(ProductController.handleDeleteProduct);

export default router;