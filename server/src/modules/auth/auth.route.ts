import { Router } from "express";
import { validate } from "@/middlewares/index.js";
import { loginBodySchema, registerBodySchema } from "./auth.validation.js";
import { authController } from "./auth.controller.js";

const authRouter = Router();

authRouter.post(
  "/login",
  validate({ body: loginBodySchema }),
  authController.login
);

authRouter.post(
  "/register",
  validate({ body: registerBodySchema }),
  authController.register
);

export default authRouter;
