import { asyncHandler } from "@/middlewares/asyncHandler.js";
import { userService } from "./user.service.js";

export const userController = {
  getMe: asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const user = await userService.getMe(userId);

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  }),
};
