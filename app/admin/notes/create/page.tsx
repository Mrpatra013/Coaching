"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NoteForm } from "@/app/admin/notes/_components/NoteForm";
import { NoteSchemaType } from "@/app/admin/notes/_components/note-schema";
import { createNote } from "@/app/admin/notes/create/action";
import { tryCatch } from "@/hooks/try-catch";
import { useConfetti } from "@/hooks/use-confetti";

export default function CreateNotePage() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { triggerConfetti } = useConfetti();

  function onSubmit(values: NoteSchemaType) {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(createNote(values));

      if (error) {
        toast.error("An unexpected error occured . please try again");
        return;
      }

      if (result.status === "success") {
        toast.success(result.message);
        triggerConfetti();
        router.push("/admin/notes");
      } else if (result.status === "error") {
        toast.error(result.message);
      }
    });
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Create Note</h1>

        <Link
          href="/admin/notes"
          className="bg-primary text-white px-4 py-2 rounded-md"
        >
          My Notes
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>
            Provide the details and files for the study note.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NoteForm onSubmit={onSubmit} isPending={isPending} />
        </CardContent>
      </Card>
    </>
  );
}
