import express from "express";
import * as LeadController from "./lead.controller.js";
import protect from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js"; // New: Zod middleware
import { createLeadSchema } from "./lead.validation.js";

const router = express.Router();

router.use(protect); // Global protection for all lead routes

router.route("/")
  .get(LeadController.handleGetLeads)
  .post(validate(createLeadSchema), LeadController.handleCreateLead);

router.route("/:id")
.get(LeadController.handleGetLeadById)
.put(LeadController.handleUpdateLead)
.delete(LeadController.handleDeleteLead);

export default router;