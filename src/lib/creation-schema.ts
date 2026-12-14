import { z } from "zod";

const safePath = /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9_@./ -]+$/;

export const generatedProjectSchema = z.object({
  name: z.string().trim().min(1).max(80),
  summary: z.string().trim().min(1).max(600),
  platform: z.string().trim().min(1).max(100),
  files: z.array(z.object({
    path: z.string().trim().min(1).max(140).regex(safePath, "Unsafe project path"),
    content: z.string().min(1).max(100000),
  }).strict()).min(1).max(40),
  buildInstructions: z.array(z.string().trim().min(1).max(700)).min(1).max(20),
}).strict().superRefine((project, context) => {
  if (!project.files.some((file) => file.path === "index.html")) {
    context.addIssue({ code: "custom", message: "An instant-preview index.html is required", path: ["files"] });
  }
  const paths = new Set(project.files.map((file) => file.path));
  if (paths.size !== project.files.length) {
    context.addIssue({ code: "custom", message: "Project paths must be unique", path: ["files"] });
  }
  const totalSize = project.files.reduce((sum, file) => sum + file.content.length, 0);
  if (totalSize > 300000) {
    context.addIssue({ code: "custom", message: "Project is too large", path: ["files"] });
  }
});

export type GeneratedProject = z.infer<typeof generatedProjectSchema>;

export const generatedImageSchema = z.object({
  url: z.string().min(1).max(8000000),
  mediaType: z.literal("image/jpeg"),
  filename: z.string().min(1).max(120),
}).strict();

export type GeneratedImage = z.infer<typeof generatedImageSchema>;
