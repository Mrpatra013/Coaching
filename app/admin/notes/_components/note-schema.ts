import { z } from "zod";
import { CLASSES, STREAMS, needsStream } from "@/lib/notes-taxonomy";

export const noteSchema = z
  .object({
    title: z
      .string()
      .min(1, { message: "Title must be at least 1 character long" })
      .max(100, { message: "Title must be at most 100 characters long" }),
    description: z
      .string()
      .min(3, { message: "Description must be at least 3 characters long" }),
    classLevel: z.enum(CLASSES, { message: "Class is required" }),
    stream: z.enum(STREAMS).optional(),
    subject: z.string().min(1, { message: "Subject is required" }),
    fileKey: z.string().min(1, { message: "A PDF file is required" }),
    fileName: z.string().min(1, { message: "File name is required" }),
    thumbnailKey: z.string().min(1, { message: "A thumbnail image is required" }),
  })
  .refine((data) => (needsStream(data.classLevel) ? !!data.stream : true), {
    message: "Stream is required for class 11 and 12",
    path: ["stream"],
  });

export type NoteSchemaType = z.infer<typeof noteSchema>;
