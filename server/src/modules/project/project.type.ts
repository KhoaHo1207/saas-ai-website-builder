import type { Types } from "mongoose";
import type {
  IMessage,
  IPlannedFile,
  IProject,
  ProjectFiles,
} from "@/models/project.model.js";
export type { CreateProjectBody } from "./project.validation.js";

/** List item — không kèm files (nặng). */
export type PublicProject = {
  id: string;
  name: string;
  description: string;
  status: IProject["status"];
  published: boolean;
  version: number;
  owner: string;
  createdAt?: Date;
  updatedAt?: Date;
};

/** Detail — files đã flatten: path → content string. */
export type PublicProjectDetail = PublicProject & {
  files: Record<string, string>;
  messages: IMessage[];
  filesPlanned: IPlannedFile[];
  filesGenerated: string[];
  currentFile: string | null;
  error: string | null;
};

export type CreateProjectData = {
  name: string;
  description: string;
  files: ProjectFiles;
  messages: IMessage[];
  version: number;
  owner: Types.ObjectId;
  published: boolean;
  status: IProject["status"];
  filesPlanned: IPlannedFile[];
  filesGenerated: string[];
  currentFile: string | null;
  error: string | null;
};
