import Link from "next/link";
import { adminGetNote } from "@/app/data/admin/admin-get-note";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EditNoteForm } from "@/app/admin/notes/_components/EditNoteForm";

type Params = Promise<{ notesId: string }>;

export default async function EditNotePage({ params }: { params: Params }) {
  const { notesId } = await params;
  const data = await adminGetNote(notesId);

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Edit Note: <span className="pl-2 text-primary">{data.title}</span>
        </h1>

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
            Update the details and files for this study note.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EditNoteForm data={data} />
        </CardContent>
      </Card>
    </>
  );
}
