"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { NoteForm } from "./NoteForm";
import { NoteSchemaType } from "./note-schema";
import { updateNote } from "@/app/admin/notes/[notesId]/action";
import { tryCatch } from "@/hooks/try-catch";
import { AdminNoteSingularType } from "@/app/data/admin/admin-get-note";

interface iAppProps {
  data: AdminNoteSingularType;
}

export function EditNoteForm({ data }: iAppProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function onSubmit(values: NoteSchemaType) {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(
        updateNote(values, data.id)
      );

      if (error) {
        toast.error("An unexpected error occured . please try again");
        return;
      }

      if (result.status === "success") {
        toast.success(result.message);
        router.push("/admin/notes");
      } else if (result.status === "error") {
        toast.error(result.message);
      }
    });
  }

  return (
    <NoteForm
      onSubmit={onSubmit}
      isPending={isPending}
      submitLabel="Update Note"
      pendingLabel="Updating..."
      defaultValues={{
        title: data.title,
        description: data.description,
        classLevel: data.classLevel as NoteSchemaType["classLevel"],
        stream: (data.stream ?? undefined) as NoteSchemaType["stream"],
        subject: data.subject,
        fileKey: data.fileKey,
        fileName: data.fileName,
        thumbnailKey: data.thumbnailKey,
      }}
    />
  );
}
