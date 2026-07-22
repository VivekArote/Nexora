import ApiResponse from "../../utils/ApiResponse.js";
import User from "../auth/user.model.js";

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}, "-password").sort({ createdAt: -1 });

    res.status(200).json(
      new ApiResponse(200, users, "Users fetched successfully")
    );
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json(
        new ApiResponse(404, null, "User not found")
      );
    }

    res.status(200).json(
      new ApiResponse(200, user, "User fetched successfully")
    );
  } catch (error) {
    next(error);
  }
};