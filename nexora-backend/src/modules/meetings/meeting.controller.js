import ApiResponse from "../../utils/ApiResponse.js";
import {
  createMeetingService,
  getAllMeetingsService,
  getMeetingByIdService,
  updateMeetingService,
  deleteMeetingService,
  getMeetingOptionsService,
} from "./meeting.service.js";

export const createMeeting = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      createdBy: req.user._id,
      // If assignedTo not provided, default to the creator
      assignedTo: req.body.assignedTo || req.user._id,
    };

    const meeting = await createMeetingService(payload);
    res.status(201).json(
      new ApiResponse(201, meeting, "Meeting created successfully")
    );
  } catch (error) {
    next(error);
  }
};

export const getMeetings = async (req, res, next) => {
  try {
    const page    = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit   = parseInt(req.query.limit, 10) || 20;
    const sort    = { [req.query.sort || "createdAt"]: req.query.order === "asc" ? 1 : -1 };
    const search  = req.query.search;
    const lead    = req.query.lead;
    const assignedTo = req.query.assignedTo;
    const platForm   = req.query.platForm;
    const meetingType = req.query.meetingType;
    const meetingDone = req.query.meetingDone;
    const from    = req.query.from;
    const to      = req.query.to;

    const filters = {};
    if (lead)        filters.lead        = lead;
    if (assignedTo)  filters.assignedTo  = assignedTo;
    if (platForm)    filters.platForm    = platForm;
    if (meetingType) filters.meetingType = meetingType;
    if (meetingDone !== undefined && meetingDone !== "") {
      filters.meetingDone = meetingDone === "true";
    }
    if (from || to) {
      filters.createdAt = {};
      if (from) filters.createdAt.$gte = new Date(from);
      if (to)   filters.createdAt.$lte = new Date(to);
    }
    if (search) {
      filters.$or = [
        { title:       { $regex: search, $options: "i" } },
        { desc:        { $regex: search, $options: "i" } },
        { meetingLink: { $regex: search, $options: "i" } },
      ];
    }

    const skip   = (page - 1) * limit;
    const result = await getAllMeetingsService(filters, skip, limit, sort);

    // Shape the response to match what the frontend expects:
    // data.content (array) and data.totalElements (count)
    res.status(200).json(
      new ApiResponse(200, {
        content:       result.meetings,
        totalElements: result.total,
        pages:         result.pages,
        currentPage:   result.currentPage,
      }, "Meetings retrieved successfully")
    );
  } catch (error) {
    next(error);
  }
};

export const getMeetingById = async (req, res, next) => {
  try {
    const meeting = await getMeetingByIdService(req.params.id);
    if (!meeting) {
      return res.status(404).json(
        new ApiResponse(404, null, "Meeting not found")
      );
    }
    res.status(200).json(
      new ApiResponse(200, meeting, "Meeting retrieved successfully")
    );
  } catch (error) {
    next(error);
  }
};

export const updateMeeting = async (req, res, next) => {
  try {
    const meeting = await getMeetingByIdService(req.params.id);
    if (!meeting) {
      return res.status(404).json(
        new ApiResponse(404, null, "Meeting not found")
      );
    }

    const userRole      = req.user.role;
    const isAdmin       = ["super_admin", "admin"].includes(userRole);
    const isAssigned    = meeting.assignedTo?._id?.toString() === req.user._id.toString();
    const isCreator     = meeting.createdBy?._id?.toString()  === req.user._id.toString();

    if (!isAdmin && !isAssigned && !isCreator) {
      return res.status(403).json(
        new ApiResponse(403, null, "Access denied to update this meeting")
      );
    }

    const updatedMeeting = await updateMeetingService(req.params.id, req.body);
    res.status(200).json(
      new ApiResponse(200, updatedMeeting, "Meeting updated successfully")
    );
  } catch (error) {
    next(error);
  }
};

export const deleteMeeting = async (req, res, next) => {
  try {
    const meeting = await getMeetingByIdService(req.params.id);
    if (!meeting) {
      return res.status(404).json(
        new ApiResponse(404, null, "Meeting not found")
      );
    }

    const isAdmin = ["super_admin", "admin"].includes(req.user.role);
    if (!isAdmin) {
      return res.status(403).json(
        new ApiResponse(403, null, "Only admins can delete meetings")
      );
    }

    await deleteMeetingService(req.params.id);
    res.status(200).json(
      new ApiResponse(200, null, "Meeting deleted successfully")
    );
  } catch (error) {
    next(error);
  }
};

export const getMeetingOptions = async (req, res, next) => {
  try {
    const options = getMeetingOptionsService();
    res.status(200).json(
      new ApiResponse(200, options, "Meeting options retrieved successfully")
    );
  } catch (error) {
    next(error);
  }
};
