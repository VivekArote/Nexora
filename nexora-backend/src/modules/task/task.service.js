import * as TaskRepo from "./task.repository.js";
import ApiError from "../../utils/ApiError.js";
import mongoose from "mongoose";

// Returns the value only if it's a valid 24-char hex ObjectId string, otherwise undefined
const toObjectId = (val) => {
    if (!val) return undefined;
    if (mongoose.Types.ObjectId.isValid(val)) return val;
    return undefined;
};

export const createNewTask = async (taskData, creatorId) => {
    // Ensure assignedTo is always an array of valid ObjectIds
    let assignedTo = taskData.assignedTo;
    if (!Array.isArray(assignedTo)) {
        assignedTo = assignedTo ? [assignedTo] : [];
    }
    assignedTo = assignedTo.filter((id) => mongoose.Types.ObjectId.isValid(id));

    // Sanitize optional ObjectId fields — empty strings must be dropped
    const data = {
        ...taskData,
        assignedTo,
        createdBy: creatorId,
        assignedBy: toObjectId(taskData.assignedBy),
        lead:       toObjectId(taskData.lead),
    };

    // Remove undefined keys so Mongoose doesn't try to cast them
    Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);

    return TaskRepo.save(data);
};

export const listAllTasks = async ({ page, limit, search, filters } = {}) => {
    return TaskRepo.findAll({ page, limit, search, filters });
};

export const listTaskById = async (id) => {
    const task = await TaskRepo.findbyId(id);
    if (!task) throw new ApiError(404, "Task not found");
    return task;
};

export const updateTaskInfo = async (taskId, updateData) => {
    // Ensure assignedTo stays an array of valid ObjectIds if provided
    if (updateData.assignedTo !== undefined) {
        let assignedTo = Array.isArray(updateData.assignedTo)
            ? updateData.assignedTo
            : updateData.assignedTo ? [updateData.assignedTo] : [];
        updateData.assignedTo = assignedTo.filter((id) => mongoose.Types.ObjectId.isValid(id));
    }

    // Sanitize optional ObjectId fields
    if (updateData.assignedBy !== undefined) {
        updateData.assignedBy = toObjectId(updateData.assignedBy);
        if (updateData.assignedBy === undefined) delete updateData.assignedBy;
    }
    if (updateData.lead !== undefined) {
        updateData.lead = toObjectId(updateData.lead);
        if (updateData.lead === undefined) delete updateData.lead;
    }
    if (updateData.createdBy !== undefined) {
        updateData.createdBy = toObjectId(updateData.createdBy);
        if (updateData.createdBy === undefined) delete updateData.createdBy;
    }

    const task = await TaskRepo.updateById(taskId, updateData);
    if (!task) throw new ApiError(404, "Task not found");
    return task;
};

export const updateTaskStage = async (taskId, newStage) => {
    const task = await TaskRepo.updateById(taskId, { taskStages: newStage });
    if (!task) throw new ApiError(404, "Task not found");
    return task;
};

export const deleteTaskById = async (id) => {
    const task = await TaskRepo.deleteById(id);
    if (!task) throw new ApiError(404, "Task not found");
    return task;
};

export const toggleSubtaskStatus = async (taskId, subtaskId) => {
    const task = await TaskRepo.findbyId(taskId);
    if (!task) throw new ApiError(404, "Task not found");

    const subtask = task.subtasks.id(subtaskId);
    if (!subtask) throw new ApiError(404, "Subtask not found");

    subtask.isDone = !subtask.isDone;
    await task.save();
    return task;
};
