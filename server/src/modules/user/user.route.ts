import { authenticate } from "@/middlewares/auth.js";
import { Router } from "express";
import { userController } from "./user.controller.js";

const userRouter = Router();

userRouter.get("/me", authenticate, userController.getMe);

export default userRouter;
