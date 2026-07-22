import ApiResponse from "../../utils/ApiResponse.js";
import {
  createTicketService,
  getAllTicketsService,
  getTicketByIdService,
  updateTicketService,
  deleteTicketService,
  getTicketOptionsService,
} from "./ticket.service.js";

export const createTicket = async (req, res) => {
  try {
    const tags = Array.isArray(req.body.tags)
      ? req.body.tags
      : typeof req.body.tags === "string"
      ? req.body.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      : [];

    const payload = {
      ...req.body,
      tags,
      createdBy: req.user._id,
    };

    const ticket = await createTicketService(payload);
    res.status(201).json(
      new ApiResponse(201, ticket, "Ticket created successfully")
    );
  } catch (error) {
    res.status(500).json(
      new ApiResponse(500, null, error.message || "Failed to create ticket")
    );
  }
};

export const getTickets = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const sortField = req.query.sort || "createdAt";
    const sortOrder = req.query.order === "asc" ? 1 : -1;
    const search = req.query.search;
    const status = req.query.status;
    const priority = req.query.priority;
    const category = req.query.category;
    const assignedTo = req.query.assignedTo;

    const filters = {};
    if (status) filters.status = status;
    if (priority) filters.priority = priority;
    if (category) filters.category = category;
    if (assignedTo) filters.assignedTo = assignedTo;
    if (search) {
      filters.$or = [
        { subject: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    const skip = (page - 1) * limit;
    const sort = { [sortField]: sortOrder };
    const result = await getAllTicketsService(filters, skip, limit, sort);

    res.status(200).json(
      new ApiResponse(200, result, "Tickets retrieved successfully")
    );
  } catch (error) {
    res.status(500).json(
      new ApiResponse(500, null, error.message || "Failed to retrieve tickets")
    );
  }
};

export const getTicketById = async (req, res) => {
  try {
    const ticket = await getTicketByIdService(req.params.id);
    if (!ticket) {
      return res.status(404).json(
        new ApiResponse(404, null, "Ticket not found")
      );
    }

    res.status(200).json(
      new ApiResponse(200, ticket, "Ticket retrieved successfully")
    );
  } catch (error) {
    res.status(500).json(
      new ApiResponse(500, null, error.message || "Failed to retrieve ticket")
    );
  }
};

export const updateTicket = async (req, res) => {
  try {
    const ticket = await getTicketByIdService(req.params.id);
    if (!ticket) {
      return res.status(404).json(
        new ApiResponse(404, null, "Ticket not found")
      );
    }

    const userIsAdmin = ["super_admin", "admin"].includes(req.user.role);
    const userIsAssigned = ticket.assignedTo && ticket.assignedTo._id.toString() === req.user._id.toString();
    const userIsCreator = ticket.createdBy && ticket.createdBy._id.toString() === req.user._id.toString();

    if (!userIsAdmin && !userIsAssigned && !userIsCreator) {
      return res.status(403).json(
        new ApiResponse(403, null, "Access denied to update this ticket")
      );
    }

    const tags = Array.isArray(req.body.tags)
      ? req.body.tags
      : typeof req.body.tags === "string"
      ? req.body.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      : [];

    const payload = {
      ...req.body,
      tags,
    };

    const updatedTicket = await updateTicketService(req.params.id, payload);
    res.status(200).json(
      new ApiResponse(200, updatedTicket, "Ticket updated successfully")
    );
  } catch (error) {
    res.status(500).json(
      new ApiResponse(500, null, error.message || "Failed to update ticket")
    );
  }
};

export const deleteTicket = async (req, res) => {
  try {
    const ticket = await getTicketByIdService(req.params.id);
    if (!ticket) {
      return res.status(404).json(
        new ApiResponse(404, null, "Ticket not found")
      );
    }

    if (!["super_admin", "admin"].includes(req.user.role)) {
      return res.status(403).json(
        new ApiResponse(403, null, "Only admins can delete tickets")
      );
    }

    await deleteTicketService(req.params.id);
    res.status(200).json(
      new ApiResponse(200, null, "Ticket deleted successfully")
    );
  } catch (error) {
    res.status(500).json(
      new ApiResponse(500, null, error.message || "Failed to delete ticket")
    );
  }
};

export const getTicketOptions = async (req, res) => {
  try {
    const options = getTicketOptionsService();
    res.status(200).json(
      new ApiResponse(200, options, "Ticket options retrieved successfully")
    );
  } catch (error) {
    res.status(500).json(
      new ApiResponse(500, null, error.message || "Failed to retrieve ticket options")
    );
  }
};
