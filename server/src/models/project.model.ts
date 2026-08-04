import { type HydratedDocument, type Types, model, Schema } from "mongoose";

export interface IMessage {
  role: "user" | "assistant";
  content: string;
}
export type MessageDocument = HydratedDocument<IMessage>;

const messageSchema = new Schema<IMessage>(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  }
);

export interface IPlannedFile {
  path: string;
  description: string;
}

export type PlannedFileDocument = HydratedDocument<IPlannedFile>;

const plannedFileSchema = new Schema<IPlannedFile>(
  {
    path: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  }
);

/** File trong project: key = path, value = metadata + content. */
export type ProjectFileEntry = {
  content: string;
};

export type ProjectFiles = Record<string, ProjectFileEntry>;

export interface IProject {
  name: string;
  description: string;
  files: ProjectFiles;
  messages: IMessage[];
  version: number;
  owner: Types.ObjectId;
  published: boolean;
  status: "pending" | "generating" | "revising" | "completed" | "failed";
  filesPlanned: IPlannedFile[];
  filesGenerated: string[];
  currentFile: string | null;
  error: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ProjectDocument = HydratedDocument<IProject>;

const projectSchema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: true,
      default: "Untitled Project",
    },
    description: {
      type: String,
      required: true,
      default: "No description",
    },
    files: {
      type: Schema.Types.Mixed,
      required: true,
      default: {},
    },
    messages: {
      type: [messageSchema],
      required: true,
      default: [],
    },
    version: {
      type: Number,
      required: true,
      default: 1,
    },
    owner: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    published: {
      type: Boolean,
      required: true,
      default: false,
    },
    status: {
      type: String,
      enum: ["pending", "generating", "revising", "completed", "failed"],
      default: "pending",
    },
    filesPlanned: {
      type: [plannedFileSchema],
      default: [],
    },
    filesGenerated: {
      type: [String],
      default: [],
    },
    currentFile: {
      type: String,
      default: null,
    },
    error: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const Project = model<IProject>("Project", projectSchema);
