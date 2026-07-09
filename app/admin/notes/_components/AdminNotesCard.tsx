import { AdminNoteType } from "@/app/data/admin/admin-get-notes";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useConstruct } from "@/hooks/use-construct";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Layers,
  MoreVertical,
  PencilIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface iAppProps {
  data: AdminNoteType;
}

// The description is stored as Tiptap JSON. Pull out the plain text and keep only
// the first sentence (everything up to and including the first full stop).
function getDescriptionSnippet(description: string): string {
  let text = "";

  try {
    const json = JSON.parse(description);
    const extract = (node: any): void => {
      if (!node) return;
      if (typeof node.text === "string") text += node.text;
      if (Array.isArray(node.content)) node.content.forEach(extract);
      if (node.type === "paragraph" || node.type === "heading") text += " ";
    };
    extract(json);
  } catch {
    text = description;
  }

  text = text.trim();
  const firstStop = text.indexOf(".");
  return firstStop === -1 ? text : text.slice(0, firstStop + 1);
}

export function AdminNotesCard({ data }: iAppProps) {
  const ThumbnailUrl = useConstruct(data.thumbnailKey);
  const snippet = getDescriptionSnippet(data.description);

  return (
    <Card className="group relative py-0 gap-0">
      <div className="absolute top-2 right-2 z-10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {/* Edit Note */}
            <DropdownMenuItem asChild>
              <Link href={`/admin/notes/${data.id}`}>
                <PencilIcon className="size-4 mr-2" />
                Edit Note
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Published / Draft status pill */}
      <div className="absolute top-2 left-2 z-10">
        <Badge variant={data.isPublished ? "default" : "secondary"}>
          {data.isPublished ? "Published" : "Draft"}
        </Badge>
      </div>

      <Image
        src={ThumbnailUrl}
        alt="Thumbnail"
        width={600}
        height={400}
        className="w-full rounded-t-lg aspect-video h-full object-cover"
      />

      <CardContent className="px-4 py-4">
        <Link
          href={`/admin/notes/${data.id}`}
          className="font-bold text-2xl line-clamp-2 hover:underline group-hover:text-primary transition-colors"
        >
          {data.title}
        </Link>

        <p className="line-clamp-2 text-sm text-muted-foreground leading-tight mt-4">
          {snippet}
        </p>

        {/* Taxonomy — class / stream / subject with purple logos, in uppercase */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-x-2">
            <GraduationCap className="size-6 p-1 rounded-md text-primary bg-primary/10" />
            <p className="text-sm text-muted-foreground uppercase">
              Class {data.classLevel}
            </p>
          </div>

          {data.stream && (
            <div className="flex items-center gap-x-2">
              <Layers className="size-6 p-1 rounded-md text-primary bg-primary/10" />
              <p className="text-sm text-muted-foreground uppercase">
                {data.stream}
              </p>
            </div>
          )}

          <div className="flex items-center gap-x-2">
            <BookOpen className="size-6 p-1 rounded-md text-primary bg-primary/10" />
            <p className="text-sm text-muted-foreground uppercase">
              {data.subject}
            </p>
          </div>
        </div>

        <Link
          href={`/admin/notes/${data.id}`}
          className={buttonVariants({
            className: "w-full mt-4",
          })}
        >
          Edit Note <ArrowRight className="size-4" />
        </Link>
      </CardContent>
    </Card>
  );
}

export function AdminNotesCardSkeleton() {
  return (
    <Card className="group relative py-0 gap-0">
      <div className="absolute top-2 right-2 z-10 flex items-center gap-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="size-8 rounded-md" />
      </div>
      <div className="w-full relative h-fit">
        <Skeleton className="w-full rounded-t-lg aspect-video h-[250px] object-cover" />
      </div>
      <CardContent className="p-4">
        <Skeleton className="h-6 w-3/4 mb-2 rounded" />
        <Skeleton className="h-4 w-full mt-4 rounded" />
        <Skeleton className="h-4 w-2/3 mt-2 rounded" />
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-x-2">
            <Skeleton className="size-6 rounded-md" />
            <Skeleton className="h-4 w-16 rounded" />
          </div>
          <div className="flex items-center gap-x-2">
            <Skeleton className="size-6 rounded-md" />
            <Skeleton className="h-4 w-16 rounded" />
          </div>
          <div className="flex items-center gap-x-2">
            <Skeleton className="size-6 rounded-md" />
            <Skeleton className="h-4 w-16 rounded" />
          </div>
        </div>
        <Skeleton className="w-full h-10 rounded mt-4" />
      </CardContent>
    </Card>
  );
}
