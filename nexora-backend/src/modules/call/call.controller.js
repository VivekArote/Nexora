import * as callService from "./call.service.js";
import ApiResponse from "../../utils/ApiResponse.js";

export const createCall = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const call = await callService.createCall(req.body, userId);
    res.status(201).json(new ApiResponse(201, call, "Call created successfully"));
  } catch (error) {
    res.status(400).json(new ApiResponse(400, null, error.message || "Failed to create call"));
  }
};

export const getAllCalls = async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = parseInt(req.query.limit, 10) || 10;
    const search     = req.query.search;
    const lead       = req.query.lead;
    const assignedTo = req.query.assignedTo;
    const createdBy  = req.query.createdBy;
    const callDone   = req.query.callDone;

    const filter = {};
    if (lead)       filter.lead       = lead;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (createdBy)  filter.createdBy  = createdBy;
    if (callDone !== undefined && callDone !== "") {
      filter.callDone = callDone === "true";
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { desc:  { $regex: search, $options: "i" } },
      ];
    }

    const result = await callService.getAllCalls(page, limit, filter);
    res.status(200).json(new ApiResponse(200, result, "Calls retrieved successfully"));
  } catch (error) {
    res.status(400).json(new ApiResponse(400, null, error.message || "Failed to fetch calls"));
  }
};

export const getCallById = async (req, res) => {
  try {
    const call = await callService.getCallById(req.params.id);
    res.status(200).json(new ApiResponse(200, call, "Call retrieved successfully"));
  } catch (error) {
    res.status(404).json(new ApiResponse(404, null, error.message || "Call not found"));
  }
};

export const updateCall = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const call = await callService.updateCall(req.params.id, req.body, userId);
    res.status(200).json(new ApiResponse(200, call, "Call updated successfully"));
  } catch (error) {
    res.status(400).json(new ApiResponse(400, null, error.message || "Failed to update call"));
  }
};

export const deleteCall = async (req, res) => {
  try {
    const call = await callService.deleteCall(req.params.id);
    res.status(200).json(new ApiResponse(200, call, "Call deleted successfully"));
  } catch (error) {
    res.status(404).json(new ApiResponse(404, null, error.message || "Call not found"));
  }
};

// Keep for backward compat (used by lead-scoped queries)
export const getCallsByLead = async (req, res) => {
  try {
    const { lead, page = 1, limit = 10, search } = req.query;
    if (!lead) throw new Error("Lead ID is required");

    const filter = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { desc:  { $regex: search, $options: "i" } },
      ];
    }

    const result = await callService.getCallsByLead(lead, parseInt(page), parseInt(limit), filter);
    res.status(200).json(new ApiResponse(200, result, "Calls retrieved successfully"));
  } catch (error) {
    res.status(400).json(new ApiResponse(400, null, error.message || "Failed to fetch calls"));
  }
};
