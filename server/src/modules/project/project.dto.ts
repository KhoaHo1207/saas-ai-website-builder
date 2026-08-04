import { Types } from "mongoose";
import type { ProjectDocument, ProjectFiles } from "@/models/project.model.js";
import type {
  CreateProjectBody,
  CreateProjectData,
  PublicProject,
  PublicProjectDetail,
} from "./project.type.js";

export function toCreateProjectData(
  input: CreateProjectBody,
  userId: string
): CreateProjectData {
  return {
    name: "Planning project...",
    description: input.prompt,
    files: {},
    messages: [
      {
        role: "user",
        content: input.prompt,
      },
      {
        role: "assistant",
        content: "Planning project structure...",
      },
    ],
    version: 1,
    owner: new Types.ObjectId(userId),
    published: false,
    status: "pending",
    filesPlanned: [],
    filesGenerated: [],
    currentFile: null,
    error: null,
  };
}

export function toPublicProject(project: ProjectDocument): PublicProject {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    status: project.status,
    published: project.published,
    version: project.version,
    owner: String(project.owner),
    ...(project.createdAt !== undefined
      ? { createdAt: project.createdAt }
      : {}),
    ...(project.updatedAt !== undefined
      ? { updatedAt: project.updatedAt }
      : {}),
  };
}

/**
 * Flatten files DB:
 *   { "src/App.tsx": { content: "..." } }
 * → { "src/App.tsx": "..." }
 * để FE editor dùng trực tiếp path → content.
 */
export function toFlattenedFiles(files: ProjectFiles): Record<string, string> {
  const flattened: Record<string, string> = {};

  for (const [path, entry] of Object.entries(files)) {
    flattened[path] = entry.content;
  }

  return flattened;
}

export function toPublicProjectDetail(
  project: ProjectDocument
): PublicProjectDetail {
  return {
    ...toPublicProject(project),
    files: toFlattenedFiles(project.files ?? {}),
    messages: project.messages,
    filesPlanned: project.filesPlanned,
    filesGenerated: project.filesGenerated,
    currentFile: project.currentFile,
    error: project.error,
  };
}
