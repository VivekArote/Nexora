import express from "express";
import { chat, ingestPdf } from "./chatbot.controller.js";
import protect from "../../middlewares/auth.middleware.js";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

/**
 * POST /api/v1/chatbot/chat
 * Send a message to the RAG chatbot
 */
router.post("/chat", protect, chat);

/**
 * POST /api/v1/chatbot/ingest
 * Upload a PDF to ingest into the vector store
 */
router.post("/ingest", protect, upload.single("file"), ingestPdf);

export default router;
