import express from "express";
import {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  getTicketOptions,
} from "./ticket.controller.js";
import { validateTicketData } from "./ticket.validation.js";
import protect from "../../middlewares/auth.middleware.js";
import role from "../../middlewares/role.middleware.js";

const router = express.Router();

router.get("/options", protect, getTicketOptions);
router.get("/", protect, getTickets);
router.get("/:id", protect, getTicketById);
router.post(
  "/",
  protect,
  role(["super_admin", "admin", "employee"]),
  validateTicketData,
  createTicket
);
router.put(
  "/:id",
  protect,
  role(["super_admin", "admin", "employee"]),
  validateTicketData,
  updateTicket
);
router.delete(
  "/:id",
  protect,
  role(["super_admin", "admin"]),
  deleteTicket
);

export default router;
