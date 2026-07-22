import * as DashboardService from "./dashboard.service.js";
import ApiResponse from "../../utils/ApiResponse.js";

export const handleGetStats = async (req, res, next) => {
    try {
        const dashboardData = await DashboardService.getDashboardSummary();
        res.status(200).json(
            new ApiResponse(200, dashboardData, "Dashboard analytics generated successfully")
        );
    } catch (error) {
        next(error);
    }
};