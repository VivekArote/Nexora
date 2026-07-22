import * as TaskService from "./task.service.js";
import ApiResponse from "../../utils/ApiResponse.js";

export const handleCreateTask = async (req, res, next) => {
    try {
        const creatorId = req.user._id || req.user.id;
        const task = await TaskService.createNewTask(req.body, creatorId);
        res.status(201).json(new ApiResponse(201, task, "Task created successfully"));
    } catch (error) {
        next(error);
    }
};

export const handleGetTasks = async (req, res, next) => {
    try {
        const page   = parseInt(req.query.page)   || 1;
        const limit  = parseInt(req.query.limit)  || 10;
        const search = req.query.search           || "";

        // Build filter object from supported query params
        const filters = {};
        if (req.query.assignedTo) filters.assignedTo = req.query.assignedTo;
        if (req.query.createdBy)  filters.createdBy  = req.query.createdBy;
        if (req.query.taskStages) filters.taskStages = req.query.taskStages;
        if (req.query.taskStatus !== undefined) {
            filters.taskStatus = req.query.taskStatus === "true";
        }

        const result = await TaskService.listAllTasks({ page, limit, search, filters });

        // Return the paginated shape directly so the frontend can read
        // data?.content and data?.totalElements without a transformResponse
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export const handleGetTaskById = async (req, res, next) => {
    try {
        const task = await TaskService.listTaskById(req.params.id);
        res.status(200).json(new ApiResponse(200, task, "Task retrieved"));
    } catch (error) {
        next(error);
    }
};

export const handleUpdateTask = async (req, res, next) => {
    try {
        const task = await TaskService.updateTaskInfo(req.params.id, req.body);
        // Return the task object directly so the frontend can use it without transformResponse
        res.status(200).json(task);
    } catch (error) {
        next(error);
    }
};

export const handleDeleteTask = async (req, res, next) => {
    try {
        await TaskService.deleteTaskById(req.params.id);
        res.status(200).json(new ApiResponse(200, null, "Task deleted successfully"));
    } catch (error) {
        next(error);
    }
};

export const handleUpdateTaskStage = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { stage, taskStages } = req.body;
        // Accept either "stage" or "taskStages" from the client
        const newStage = taskStages || stage;

        const task = await TaskService.updateTaskStage(id, newStage);
        res.status(200).json(new ApiResponse(200, task, `Task moved to ${newStage}`));
    } catch (error) {
        next(error);
    }
};

export const handleToggleSubtask = async (req, res, next) => {
    try {
        const { taskId, subtaskId } = req.params;
        const task = await TaskService.toggleSubtaskStatus(taskId, subtaskId);
        res.status(200).json(new ApiResponse(200, task, "Subtask status updated"));
    } catch (error) {
        next(error);
    }
};
