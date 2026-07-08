"use client";

import { useCallback, useState } from "react";
import { FileRejection, useDropzone } from "react-dropzone";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { FileText, Loader2, UploadIcon, XIcon } from "lucide-react";

interface PdfUploaderProps {
  value?: string; // existing S3 fileKey
  fileName?: string; // original file name, for display
  onChange?: (key: string) => void;
  onFileNameChange?: (name: string) => void;
}

// Self-contained PDF uploader for the Notes form. Mirrors the shared image/video
// Uploader flow (presigned PUT to /api/s3/upload) but accepts PDFs only and shows
// the selected filename instead of an image/video preview.
export function PdfUploader({
  value,
  fileName,
  onChange,
  onFileNameChange,
}: PdfUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const uploadFile = useCallback(
    async (file: File) => {
      setUploading(true);
      setProgress(0);

      try {
        // 1. Get presigned url
        const presignedResponse = await fetch("/api/s3/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            size: file.size,
            contentType: file.type,
            isImage: false,
          }),
        });

        if (!presignedResponse.ok) {
          toast.error("Failed to get presigned url");
          setUploading(false);
          return;
        }

        const { presignedUrl, key } = await presignedResponse.json();

        // 2. Upload the PDF directly to S3
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();

          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              setProgress(Math.round((event.loaded / event.total) * 100));
            }
          };

          xhr.onload = () => {
            if (xhr.status === 200 || xhr.status === 204) {
              onChange?.(key);
              onFileNameChange?.(file.name);
              toast.success("PDF uploaded successfully");
              resolve();
            } else {
              reject(new Error("File upload failed"));
            }
          };

          xhr.onerror = () => reject(new Error("File upload failed"));

          xhr.open("PUT", presignedUrl);
          xhr.setRequestHeader("Content-Type", file.type);
          xhr.send(file);
        });
      } catch {
        toast.error("Something went wrong while uploading the PDF");
      } finally {
        setUploading(false);
      }
    },
    [onChange, onFileNameChange]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        uploadFile(acceptedFiles[0]);
      }
    },
    [uploadFile]
  );

  function rejectedFiles(fileRejection: FileRejection[]) {
    if (fileRejection.length) {
      const tooManyFiles = fileRejection.find(
        (rejection) => rejection.errors[0].code === "too-many-files"
      );
      const fileSizeTooBig = fileRejection.find(
        (rejection) => rejection.errors[0].code === "file-too-large"
      );
      const wrongType = fileRejection.find(
        (rejection) => rejection.errors[0].code === "file-invalid-type"
      );

      if (tooManyFiles) toast.error("Too many files selected, max is 1");
      if (fileSizeTooBig) toast.error("File is too big, max is 20MB");
      if (wrongType) toast.error("Only PDF files are allowed");
    }
  }

  async function handleRemoveFile() {
    if (!value || isDeleting) return;

    try {
      setIsDeleting(true);

      const response = await fetch("/api/s3/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: value }),
      });

      if (!response.ok) {
        toast.error("Failed to delete file");
        return;
      }

      onChange?.("");
      onFileNameChange?.("");
      toast.success("PDF removed successfully");
    } catch {
      toast.error("Error removing file. Please try again later");
    } finally {
      setIsDeleting(false);
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [] },
    maxFiles: 1,
    multiple: false,
    maxSize: 20 * 1024 * 1024, // 20mb
    onDropRejected: rejectedFiles,
    disabled: uploading || !!value,
  });

  // Uploaded state — show the filename with a remove button
  if (value && !uploading) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-between gap-4 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <FileText className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {fileName || "Uploaded PDF"}
              </p>
              <p className="text-xs text-muted-foreground">PDF uploaded</p>
            </div>
          </div>
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={handleRemoveFile}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <XIcon className="size-4" />
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      {...getRootProps()}
      className={cn(
        "relative w-full border-2 border-dashed transition-colors duration-200 ease-in-out",
        isDragActive
          ? "border-primary bg-primary/10 border-solid"
          : "border-border hover:border-primary",
        uploading && "cursor-not-allowed opacity-80"
      )}
    >
      <CardContent className="flex flex-col items-center justify-center gap-2 p-8 text-center">
        <input {...getInputProps()} />
        {uploading ? (
          <>
            <Loader2 className="size-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Uploading... {progress}%
            </p>
          </>
        ) : (
          <>
            <div className="flex size-10 items-center justify-center rounded-full bg-muted">
              <UploadIcon className="size-5 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">
              Drop your PDF here or click to browse
            </p>
            <p className="text-xs text-muted-foreground">PDF only, max 20MB</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
