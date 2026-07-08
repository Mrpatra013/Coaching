"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Editor } from "@/components/text-editor/Editor";
import { Uploader } from "@/components/filer-uploader/Uploader";
import { Loader2, PlusIcon } from "lucide-react";
import { CLASSES, STREAMS, getSubjects, needsStream } from "@/lib/notes-taxonomy";
import { noteSchema, NoteSchemaType } from "./note-schema";
import { PdfUploader } from "./PdfUploader";

interface NoteFormProps {
  defaultValues?: Partial<NoteSchemaType>;
  onSubmit: (values: NoteSchemaType) => void;
  isPending?: boolean;
  submitLabel?: string;
  pendingLabel?: string;
}

// Shared form used by both the create and (later) edit routes for Notes.
export function NoteForm({
  defaultValues,
  onSubmit,
  isPending,
  submitLabel = "Create Note",
  pendingLabel = "Creating...",
}: NoteFormProps) {
  const form = useForm<NoteSchemaType>({
    resolver: zodResolver(noteSchema) as any,
    defaultValues: {
      title: "",
      description: "",
      classLevel: "9",
      stream: undefined,
      subject: "",
      fileKey: "",
      fileName: "",
      thumbnailKey: "",
      ...defaultValues,
    },
  });

  const classLevel = form.watch("classLevel");
  const stream = form.watch("stream");
  const showStream = needsStream(classLevel);
  const subjects = getSubjects(classLevel, stream);

  return (
    <Form {...form}>
      <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Enter note title" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Editor field={field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="classLevel"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Class</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={(val) => {
                    // Changing Class resets Stream and Subject.
                    field.onChange(val);
                    form.setValue("stream", undefined);
                    form.setValue("subject", "");
                  }}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a class" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CLASSES.map((c) => (
                      <SelectItem key={c} value={c}>
                        Class {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {showStream && (
            <FormField
              control={form.control}
              name="stream"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Stream</FormLabel>
                  <Select
                    value={field.value ?? ""}
                    onValueChange={(val) => {
                      // Changing Stream resets Subject.
                      field.onChange(val);
                      form.setValue("subject", "");
                    }}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a stream" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STREAMS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Subject</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={subjects.length === 0}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={
                          subjects.length === 0
                            ? showStream
                              ? "Select a stream first"
                              : "Select a class first"
                            : "Select a subject"
                        }
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {subjects.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="thumbnailKey"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel>Thumbnail Image</FormLabel>
              <FormControl>
                <Uploader
                  onChange={field.onChange}
                  value={field.value}
                  fileTypeAccepted="image"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="fileKey"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel>PDF File</FormLabel>
              <FormControl>
                <PdfUploader
                  value={field.value}
                  fileName={form.watch("fileName")}
                  onChange={field.onChange}
                  onFileNameChange={(name) =>
                    form.setValue("fileName", name, { shouldValidate: true })
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              {pendingLabel}
              <Loader2 className="animate-spin ml-1" />
            </>
          ) : (
            <>
              {submitLabel}
              <PlusIcon className="ml-1" size={20} />
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
