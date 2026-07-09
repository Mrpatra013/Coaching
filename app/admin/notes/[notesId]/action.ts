"use server";

import { requireAdmin } from "@/app/data/admin/require-admin";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/type";
import { request } from "@arcjet/next";
import { revalidatePath } from "next/cache";
import { noteSchema, NoteSchemaType } from "@/app/admin/notes/_components/note-schema";
import { S3 } from "@/lib/S3Client";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { env } from "@/lib/env";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5,
  })
);

// Best-effort deletion of a replaced S3 object. We never fail the whole update
// if cleanup of an old object errors — we just log it.
async function deleteS3Object(key: string) {
  try {
    await S3.send(
      new DeleteObjectCommand({
        Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME,
        Key: key,
      })
    );
  } catch (error) {
    console.log("Failed to delete old S3 object:", key, error);
  }
}

export async function updateNote(
  data: NoteSchemaType,
  noteId: string
): Promise<ApiResponse> {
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

    // 4. Load the current keys so we can clean up any replaced S3 objects.
    const existing = await prisma.note.findUnique({
      where: { id: noteId },
      select: { fileKey: true, thumbnailKey: true },
    });

    if (!existing) {
      return {
        status: "error",
        message: "Note not found",
      };
    }

    // If the PDF or thumbnail was replaced, delete the old object (no orphans).
    if (existing.fileKey && existing.fileKey !== validation.data.fileKey) {
      await deleteS3Object(existing.fileKey);
    }
    if (
      existing.thumbnailKey &&
      existing.thumbnailKey !== validation.data.thumbnailKey
    ) {
      await deleteS3Object(existing.thumbnailKey);
    }

    // 5. Update the row. stream is explicitly nulled when absent (e.g. the class
    // changed from 11/12 to 9/10) — Prisma would otherwise skip an `undefined`.
    await prisma.note.update({
      where: { id: noteId },
      data: {
        ...validation.data,
        stream: validation.data.stream ?? null,
      },
    });

    revalidatePath("/admin/notes");

    return {
      status: "success",
      message: "Note updated successfully",
    };
  } catch (error) {
    console.log(error);
    return {
      status: "error",
      message: "Failed to update note",
    };
  }
}
