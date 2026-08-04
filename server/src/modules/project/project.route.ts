import { Router } from "express";
import { authenticate, validate } from "@/middlewares/index.js";
import { projectController } from "./project.controller.js";
import { createProjectBodySchema } from "./project.validation.js";

const projectRouter = Router();

projectRouter.post(
  "/",
  authenticate,
  validate({ body: createProjectBodySchema }),
  projectController.createProject
);

projectRouter.get("/", authenticate, projectController.getOwnProjects);

projectRouter.get(
  "/:projectId",
  authenticate,
  projectController.getOwnProjectById
);

export default projectRouter;
