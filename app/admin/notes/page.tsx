import Link from "next/link";
import { Suspense } from "react";

import { adminGetNotes } from "@/app/data/admin/admin-get-notes";
import {
  AdminNotesCard,
  AdminNotesCardSkeleton,
} from "./_components/AdminNotesCard";
import { EmptyState } from "@/components/general/EmptyState";

export default function NotesPage() {
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your Notes</h1>
        <Link
          href="/admin/notes/create"
          className="bg-primary text-white px-4 py-2 rounded-md"
        >
          Create Notes
        </Link>
      </div>

      <div>
        <h1 className="text-muted-foreground">
          Here you will see all of the notes .
        </h1>
      </div>

      <Suspense fallback={<AdminNotesCardSkeletonLayout />}>
        <RenderNotes />
      </Suspense>
    </>
  );
}

async function RenderNotes() {
  const data = await adminGetNotes();

  return (
    <>
      {data.length === 0 ? (
        <EmptyState
          title="No notes found"
          description="Get started by creating your first note."
          buttonText="Create Note"
          href="/admin/notes/create"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-7">
          {data.map((note) => (
            <AdminNotesCard key={note.id} data={note} />
          ))}
        </div>
      )}
    </>
  );
}

function AdminNotesCardSkeletonLayout() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-7">
      {Array.from({ length: 4 }).map((_, index) => (
        <AdminNotesCardSkeleton key={index} />
      ))}
    </div>
  );
}
