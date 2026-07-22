import express from "express";
import * as TaskController from "./task.controller.js";
import protect from "../../middlewares/auth.middleware.js";

const router = express.Router();
router.use(protect); // All task operations require login

router.route("/")
  .post(TaskController.handleCreateTask)
  .get(TaskController.handleGetTasks);

router.route("/:id")
  .get(TaskController.handleGetTaskById)
  .put(TaskController.handleUpdateTask)    // Full edit
  .delete(TaskController.handleDeleteTask);

// Specific patches for UI interactions
router.patch("/:id/stage", TaskController.handleUpdateTaskStage);
router.patch("/:taskId/subtask/:subtaskId/toggle", TaskController.handleToggleSubtask);

export default router;