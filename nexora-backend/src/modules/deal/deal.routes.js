import express from "express";
import * as DealController from "./deal.controller.js";
import protect from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import { createDealSchema } from "./deal.validation.js";

const router = express.Router();

router.use(protect);

router.route("/")
.post(validate(createDealSchema), DealController.handleCreateDeal)
.get(DealController.handleGetDeals);

router.route("/:id")
.get(DealController.handleGetDealByid)
.put(DealController.handleUpdateDeal)
.delete(DealController.handleDeleteDeal);

router.route("/detail/:id")
.get(DealController.handleGetDealByid);

router.patch("/:id/stage", DealController.handleUpdateDealStage);

export default router;