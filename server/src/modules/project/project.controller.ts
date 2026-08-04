import { asyncHandler } from "@/middlewares/index.js";
import type { AuthenticatedRequest } from "@/types/authenticated-request.js";
import type { CreateProjectBody } from "./project.validation.js";
import { projectService } from "./project.service.js";

export const projectController = {
  createProject: asyncHandler(async (req: AuthenticatedRequest, res) => {
    const body = req.body as CreateProjectBody;
    const project = await projectService.createProject(body, req.user.id);

    await projectService.runBackgroundGeneration(project.id, body.prompt);

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  }),

  getOwnProjects: asyncHandler(async (req: AuthenticatedRequest, res) => {
    const projects = await projectService.getOwnProjects(req.user.id);

    res.status(200).json({
      success: true,
      message: "Projects fetched successfully",
      data: projects,
    });
  }),

  getOwnProjectById: asyncHandler(async (req: AuthenticatedRequest, res) => {
    const project = await projectService.getOwnProjectById(
      req.user.id,
      req.params.projectId as string
    );

    res.status(200).json({
      success: true,
      message: "Project fetched successfully",
      data: project,
    });
  }),
};
