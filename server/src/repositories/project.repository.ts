import { Types } from "mongoose";
import {
  Project,
  type IProject,
  type ProjectDocument,
} from "@/models/project.model.js";

export const projectRepository = {
  create(data: IProject): Promise<ProjectDocument> {
    return Project.create(data);
  },

  findOwnProjects(ownerId: Types.ObjectId): Promise<ProjectDocument[]> {
    return Project.find(
      { owner: ownerId },
      {
        name: 1,
        description: 1,
        version: 1,
        createdAt: 1,
        updatedAt: 1,
      }
    ).sort({ updatedAt: -1 });
  },

  findOwnProjectById(
    projectId: Types.ObjectId,
    ownerId: Types.ObjectId
  ): Promise<ProjectDocument | null> {
    return Project.findOne({ _id: projectId, owner: ownerId });
  },
};
