import Link from "next/link";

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
          Here you will see all of the Note .
        </h1>
      </div>
    </>
  );
}
