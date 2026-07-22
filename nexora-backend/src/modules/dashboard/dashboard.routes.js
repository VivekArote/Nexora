import express from "express";
import * as DashboardController from "./dashboard.controller.js";
import protect from "../../middlewares/auth.middleware.js";

const router = express.Router();


router.get("/stats", protect, DashboardController.handleGetStats);

export default router;