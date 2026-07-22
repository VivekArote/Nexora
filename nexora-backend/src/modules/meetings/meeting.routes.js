import express from "express";
import {
  createMeeting,
  getMeetings,
  getMeetingById,
  updateMeeting,
  deleteMeeting,
  getMeetingOptions,
} from "./meeting.controller.js";
import { validateMeetingData } from "./meeting.validation.js";
import protect from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect); // All meeting routes require authentication

router.get("/options", getMeetingOptions);
router.get("/",        getMeetings);
router.get("/:id",     getMeetingById);
router.post("/",       validateMeetingData, createMeeting);
router.put("/:id",     validateMeetingData, updateMeeting);
router.delete("/:id",  deleteMeeting);

export default router;
