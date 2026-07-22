import * as LeadRepo from "./lead.repository.js";
import ApiError from "../../utils/ApiError.js";

export const createLead = async (leadData) =>{

  const existingLead = await LeadRepo.getAll({ email: leadData.email});

  if(existingLead.length >0){
    throw new ApiError(400, "A lead with this email already exists");
  };

  return await LeadRepo.saveLead(leadData);
};

export const listLeads = async (query = {}) => {
  const {
    search,
    status,
    from,
    to,
    page = 1,
    assignedTo,
    createdBy,
  } = query;

  // Frontend sends "info.city" and "info.source" as literal dot-notation keys
  const cityValue   = query["info.city"];
  const sourceValue = query["info.source"];

  const filter = {};

  // Full-text search across name and email
  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: "i" } },
      { lastName:  { $regex: search, $options: "i" } },
      { email:     { $regex: search, $options: "i" } },
    ];
  }

  // Status — stored as a GeneralSetting _id string on the lead document
  if (status) {
    filter.status = status;
  }

  // City — stored flat on the lead document
  if (cityValue) {
    filter.city = { $regex: cityValue, $options: "i" };
  }

  // Source — stored flat on the lead document
  if (sourceValue) {
    filter.source = sourceValue;
  }

  // Assigned To — ObjectId string
  if (assignedTo) {
    filter.assignedTo = assignedTo;
  }

  // Date range on createdAt — frontend sends ISO strings
  if (from || to) {
    filter.createdAt = {};
    if (from) {
      const fromDate = new Date(from);
      if (!isNaN(fromDate.getTime())) {
        filter.createdAt.$gte = fromDate;
      }
    }
    if (to) {
      const toDate = new Date(to);
      if (!isNaN(toDate.getTime())) {
        filter.createdAt.$lte = toDate;
      }
    }
    // Remove empty createdAt filter if both dates were invalid
    if (!filter.createdAt.$gte && !filter.createdAt.$lte) {
      delete filter.createdAt;
    }
  }

  const pageNum  = Math.max(1, parseInt(page) || 1);
  const pageSize = 10;
  const skip     = (pageNum - 1) * pageSize;

  const [leads, totalCount] = await Promise.all([
    LeadRepo.getAll(filter, skip, pageSize),
    LeadRepo.countAll(filter),
  ]);

  return { leads, totalCount, page: pageNum, pageSize };
};

export const removeLead = async (id)=>{
  const lead = await LeadRepo.deleteById(id);
  if (!lead) throw new ApiError(404, "Lead not found");
  return lead;

};


export const getLeadDetails = async(id) =>{
  const lead = await LeadRepo.getById(id);
  if(!lead) throw new ApiError(404, "Lead Not Found");
  return lead;
};


export const updateleadInfo = async(id, updateData)=>{
  const lead = await LeadRepo.updateById(id, updateData);

  if(!lead) throw new ApiError(404, "Lead not found");

  return lead;
};

