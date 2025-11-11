import { z } from "zod"

export const contentSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required and must be less than 200 characters")
    .max(200, "Title is required and must be less than 200 characters"),
  link: z.string().url("Please enter a valid URL"),
  type: z
    .enum([
      "article",
      "video",
      "bookmark",
      "note",
      "research-paper",
      "tweet",
      "reddit",
      "podcast",
      "code-snippet",
      "image",
      "document",
      "course",
    ])
    .default("article"),
  tags: z
    .array(
      z
        .string()
        .min(2, "Tag must be between 2-30 characters")
        .max(30, "Tag must be between 2-30 characters")
        .regex(/^[a-z0-9-]+$/, "Tags must be lowercase with hyphens only (e.g, web-dev)"),
    )
    .max(10, "Maximum 10 tags allowed")
    .optional(),
  description: z.string().max(500, "Description must be at most 500 characters").optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  status: z.enum(["to-read", "reading", "completed"]).optional(),
  readingTime: z.number().min(1).max(1000).optional(),
  platform: z.enum(["youtube", "twitter", "reddit", "github", "medium", "other"]).optional(),
})

export type ContentFormData = z.infer<typeof contentSchema>
