import { Router } from "express";
import { authenticate } from "@/middlewares/index.js";
import { userController } from "./user.controller.js";

const userRouter = Router();

userRouter.get("/me", authenticate, userController.getMe);

export default userRouter;
