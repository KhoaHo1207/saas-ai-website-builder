import { z } from "zod";

export const createProjectBodySchema = z
  .object({
    prompt: z.string().min(1, { message: "Prompt is required" }),
  })
  .strict();

export type CreateProjectBody = z.infer<typeof createProjectBodySchema>;
