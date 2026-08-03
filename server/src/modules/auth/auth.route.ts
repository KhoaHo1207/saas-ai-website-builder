import { Router, type IRouter } from "express";
import { validate } from "@/middlewares/index.js";
import { loginBodySchema } from "./auth.validation.js";
import { authController } from "./auth.controller.js";

const authRouter: IRouter = Router();

authRouter.post(
  "/login",
  validate({ body: loginBodySchema }),
  authController.login
);

export default authRouter;
