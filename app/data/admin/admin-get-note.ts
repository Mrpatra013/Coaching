import "server-only";

import { requireAdmin } from "./require-admin";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";

export async function adminGetNote(id: string) {
  await requireAdmin();

  const data = await prisma.note.findUnique({
    where: {
      id: id,
    },
    select: {
      id: true,
      title: true,
      description: true,
      classLevel: true,
      stream: true,
      subject: true,
      fileKey: true,
      fileName: true,
      thumbnailKey: true,
    },
  });

  if (!data) {
    return notFound();
  }

  return data;
}

export type AdminNoteSingularType = Awaited<ReturnType<typeof adminGetNote>>;
