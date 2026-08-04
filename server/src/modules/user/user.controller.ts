import { asyncHandler } from "@/middlewares/index.js";
import type { AuthenticatedRequest } from "@/types/authenticated-request.js";
import { userService } from "./user.service.js";

export const userController = {
  getMe: asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = await userService.getMe(req.user.id);

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  }),
};
