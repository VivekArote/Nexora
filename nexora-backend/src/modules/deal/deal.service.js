import * as DealRepo from "./deal.repository.js";
import ApiError from "../../utils/ApiError.js";

export const createDeal = async (dealData, userId) => {
    return await DealRepo.save({...dealData, createdBy: userId});

};  

export  const listDeals =  async () =>{
    return await DealRepo.findAll();
};

export const getDealDetails = async (id) => {
    const deal = await DealRepo.findById(id);

    if(!deal){
         if(!deal) throw new ApiError(404, "Deal not found");
    }
    return deal;
};

export const updateDealInfo = async (id, updateData) => {
    const deal = await DealRepo.updateById(id, updateData);
    
    if(!deal){
         if(!deal) throw new ApiError(404, "Deal not found");
    }
    return deal;
};

export const removeDeal = async (id) => {
    const deal = await DealRepo.deleteById(id);

    if(!deal) throw new ApiError(404, "Deal not found");

    return deal;
};
export const updateDealStage = async (id, newStage) => {

    const validStages = ["New", "Qualification", "Discovery", "Demo", "Negotiation", "Won", "Lost"];

    if (!validStages.includes(newStage)) {
        throw new ApiError(400, "Invalid deal stage provided");
    }

    const deal = await DealRepo.updateById(id, { dealStages: newStage });
    if (!deal) throw new ApiError(404, "Deal not found");

    return deal;
};


