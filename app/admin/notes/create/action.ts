"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/type";
import { request } from "@arcjet/next";
import { revalidatePath } from "next/cache";
import { noteSchema, NoteSchemaType } from "@/app/admin/notes/_components/note-schema";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5,
  })
);

export async function createNote(data: NoteSchemaType): Promise<ApiResponse> {
  // 1. Re-verify admin permissions server-side (never trust the client).
  const session = await requireAdmin();

  try {
    // 2. Rate limit / bot protection.
    const req = await request();
    const decision = await aj.protect(req, {
      fingerprint: session.user.id,
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return {
          status: "error",
          message: "You have been blocked due to rate Limiting .",
        };
      } else {
        return {
          status: "error",
          message: "You are a Bot ! if this is a mistake contact our support .",
        };
      }
    }

    // 3. Validate the incoming data against the zod schema.
    const validation = noteSchema.safeParse(data);
    if (!validation.success) {
      return {
        status: "error",
        message: "Invalid Form data",
      };
    }

    // 4. Insert the row into prisma.note (price + isPublished use schema defaults).
    await prisma.note.create({
      data: {
        ...validation.data,
      },
    });

    // 5. Revalidate the list so the new note shows up immediately.
    revalidatePath("/admin/notes");

    return {
      status: "success",
      message: "Note Created",
    };
  } catch (error) {
    console.log(error);
    return {
      status: "error",
      message: "Failed to create note",
    };
  }
}
