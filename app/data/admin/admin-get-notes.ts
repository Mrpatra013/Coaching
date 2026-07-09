import "server-only";

import { prisma } from "@/lib/db";
import { requireAdmin } from "./require-admin";

export async function adminGetNotes() {
  await requireAdmin();

  const data = await prisma.note.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      title: true,
      description: true,
      classLevel: true,
      stream: true,
      subject: true,
      thumbnailKey: true,
      isPublished: true,
    },
  });

  return data;
}

export type AdminNoteType = Awaited<ReturnType<typeof adminGetNotes>>[0];
