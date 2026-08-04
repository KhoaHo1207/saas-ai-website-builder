import { Types } from "mongoose";
import { projectRepository } from "@/repositories/project.repository.js";
import { NotFoundError } from "@/errors/index.js";
import {
  toCreateProjectData,
  toPublicProject,
  toPublicProjectDetail,
} from "./project.dto.js";
import type {
  CreateProjectBody,
  PublicProject,
  PublicProjectDetail,
} from "./project.type.js";

export const projectService = {
  async createProject(
    input: CreateProjectBody,
    userId: string
  ): Promise<PublicProject> {
    const project = await projectRepository.create(
      toCreateProjectData(input, userId)
    );

    return toPublicProject(project);
  },

  async runBackgroundGeneration(_projectId: string, _prompt: string) {
    // TODO: AI generation pipeline
  },

  async getOwnProjects(userId: string): Promise<PublicProject[]> {
    const projects = await projectRepository.findOwnProjects(
      new Types.ObjectId(userId)
    );
    return projects.map(toPublicProject);
  },

  async getOwnProjectById(
    userId: string,
    projectId: string
  ): Promise<PublicProjectDetail> {
    const project = await projectRepository.findOwnProjectById(
      new Types.ObjectId(projectId),
      new Types.ObjectId(userId)
    );

    if (!project) {
      throw new NotFoundError("Project not found");
    }

    return toPublicProjectDetail(project);
  },
};
