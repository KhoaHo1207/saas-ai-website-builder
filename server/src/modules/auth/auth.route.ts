import { Router } from "express";
import { validate } from "@/middlewares/index.js";
import {
  loginBodySchema,
  registerBodySchema,
  verifyEmailBodySchema,
} from "./auth.validation.js";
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

authRouter.post("/logout", authController.logout);

authRouter.post(
  "/verify-email",
  validate({ body: verifyEmailBodySchema }),
  authController.verifyEmail
);
export default authRouter;
