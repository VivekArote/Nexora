import express from "express";
import protect from "../../middlewares/auth.js";
import { getAllUsers, getUserById } from "./user.controller.js";

const router = express.Router();

router.get("/", protect, getAllUsers);
router.get("/:id", protect, getUserById);

export default router;