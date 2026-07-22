import Deal from "../deal/deal.model.js";
import Lead from "../lead/lead.model.js";
import Task from "../task/task.model.js";

export const getAggregatedStats = async () => {
 
  const stats = await Deal.aggregate([
    {
      $facet: {
        // Financial metrics
        "financials": [
          {
            $group: {
              _id: null,
              totalRevenue: { $sum: { $cond: [{ $eq: ["$dealStage", "Won"] }, "$dealValue", 0] } },
              pipelineValue: { $sum: { $cond: [{ $not: { $in: ["$dealStage", ["Won", "Lost"]] } }, "$dealValue", 0] } },
              totalDeals: { $sum: 1 },
              wonDeals: { $sum: { $cond: [{ $eq: ["$dealStage", "Won"] }, 1, 0] } }
            }
          }
        ],
        "dealStages": [
          { $group: { _id: "$dealStage", count: { $sum: 1 } } }
        ]
      }
    }
  ]);

  const leadCounts = await Lead.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } }
  ]);

  const taskCounts = await Task.aggregate([
    { $group: { _id: "$stage", count: { $sum: 1 } } }
  ]);

  return {
    financials: stats[0].financials[0] || { totalRevenue: 0, pipelineValue: 0, totalDeals: 0, wonDeals: 0 },
    dealStages: stats[0].dealStages,
    leadStatus: leadCounts,
    taskStages: taskCounts
  };
};