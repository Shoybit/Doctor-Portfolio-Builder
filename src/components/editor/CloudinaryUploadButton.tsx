"use client";

import { useRef, useState } from "react";
import { ImageUp, Loader2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SignResponse {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
  resourceType: "image" | "video";
  maxBytes: number;
}

const ALLOWED_MIME: Record<"image" | "video", Set<string>> = {
  image: new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]),
  video: new Set(["video/mp4", "video/quicktime", "video/webm"]),
};

interface CloudinaryUploadButtonProps {
  onUploaded: (secureUrl: string) => void;
  mediaType?: "image" | "video";
  label?: string;
  className?: string;
}

/** Client direct signed upload to Cloudinary; the API secret never reaches the browser. */
export function CloudinaryUploadButton({
  onUploaded,
  mediaType = "image",
  label = "Upload portrait",
  className,
}: CloudinaryUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "signing" | "uploading" | "error">("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setProgress(0);

    if (!ALLOWED_MIME[mediaType].has(file.type)) {
      setStatus("error");
      setError(mediaType === "image" ? "Use a JPG, PNG, WebP or AVIF image." : "Use an MP4, MOV or WebM video.");
      return;
    }

    setStatus("signing");
    let signed: SignResponse;
    try {
      const res = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not authorize upload");
      signed = data as SignResponse;
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not authorize upload");
      return;
    }

    if (file.size > signed.maxBytes) {
      setStatus("error");
      setError(mediaType === "image" ? "Image must be smaller than 5 MB." : "Video must be smaller than 100 MB.");
      return;
    }

    const form = new FormData();
    form.append("file", file);
    form.append("api_key", signed.apiKey);
    form.append("timestamp", String(signed.timestamp));
    form.append("signature", signed.signature);
    form.append("folder", signed.folder);
    form.append("allowed_formats", signed.allowedFormats);
    form.append("resource_type", signed.resourceType);
    form.append("tags", "doctor-portfolio");

    setStatus("uploading");
    await new Promise<void>((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open(
        "POST",
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/${signed.resourceType}/upload`,
      );
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          setProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
      xhr.onload = () => {
        try {
          const body = JSON.parse(xhr.responseText);
          if (xhr.status < 200 || xhr.status >= 300) {
            throw new Error(body.error?.message ?? "Cloudinary upload failed");
          }
          const url: unknown = body.secure_url;
          if (
            typeof url !== "string" ||
            !url.startsWith("https://res.cloudinary.com/")
          ) {
            throw new Error(`Cloudinary returned an unexpected ${mediaType} URL`);
          }
          onUploaded(url);
          setStatus("idle");
        } catch (err) {
          setStatus("error");
          setError(err instanceof Error ? err.message : "Cloudinary upload failed");
        }
        resolve();
      };
      xhr.onerror = () => {
        setStatus("error");
        setError("Network error while uploading. Please try again.");
        resolve();
      };
      xhr.send(form);
    });

    if (inputRef.current) inputRef.current.value = "";
  };

  const busy = status === "signing" || status === "uploading";

  return (
    <div className={cn("space-y-1.5", className)}>
      <input
        ref={inputRef}
        type="file"
        accept={mediaType === "image" ? "image/jpeg,image/png,image/webp,image/avif" : "video/mp4,video/quicktime,video/webm"}
        className="sr-only"
        aria-label={`Choose ${mediaType} file`}
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
        ) : mediaType === "video" ? (
          <Video className="h-3.5 w-3.5" aria-hidden />
        ) : (
          <ImageUp className="h-3.5 w-3.5" aria-hidden />
        )}
        {status === "uploading" ? `Uploading ${progress}%` : label}
      </Button>
      <div className="sr-only" role="status" aria-live="polite">
        {status === "uploading" ? `Uploading portrait: ${progress}%` : ""}
        {error ?? ""}
      </div>
      {error && (
        <p role="alert" className="text-[11px] text-amber-ink">
          {error}
        </p>
      )}
    </div>
  );
}
