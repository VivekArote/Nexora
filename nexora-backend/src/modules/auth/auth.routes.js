import express from "express";
import {
  register,
  login,
  logout,
  getProfile
} from "./auth.controller.js";
import { validateRegister, validateLogin } from "./auth.validation.js";

import protect from "../../middlewares/auth.middleware.js";
import role from "../../middlewares/role.middleware.js";

const router = express.Router();

/**
 * Register a new user
 * POST /api/auth/register
 */
router.post("/register", validateRegister, register);

/**
 * Login user
 * POST /api/auth/login
 */
router.post("/login", validateLogin, login);

/**
 * Logout user
 * POST /api/auth/logout
 */
router.post("/logout", protect, logout);

/**
 * Get user profile (protected)
 * GET /api/auth/profile
 */
router.get("/profile", protect, getProfile);

/**
 * Admin only route
 * GET /api/auth/admin-only
 */
router.get(
  "/admin-only",
  protect,
  role(["admin", "super_admin"]),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome Admin",
      user: req.user
    });
  }
);

export default router;