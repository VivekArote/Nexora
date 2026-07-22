import express from "express";
import * as callController from "./call.controller.js";
import protect from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/",     callController.getAllCalls);
router.get("/:id",  callController.getCallById);
router.post("/",    callController.createCall);
router.put("/:id",  callController.updateCall);
router.delete("/:id", callController.deleteCall);

export default router;
