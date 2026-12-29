"use client";

import { toast } from "sonner";
import type { SiteContent } from "@/lib/schema";
import { useEditorStore } from "@/store/editorStore";
import { CloudinaryUploadButton } from "./CloudinaryUploadButton";
import { EditorWorkspace } from "./EditorWorkspace";
import type { EditorWorkspaceProps } from "./types";

interface EditorShellProps extends EditorWorkspaceProps {
  siteId: string;
}

/** Client boundary that wires EditorWorkspace to the real ownership-guarded APIs. */
export function EditorShell({ siteId, initial }: EditorShellProps) {
  const saveDraft = async (draft: SiteContent): Promise<string> => {
    const res = await fetch(`/api/sites/${siteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ draft }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.issues?.[0]?.message ?? data.error ?? "Could not save draft");
    }
    return typeof data.site?.draftUpdatedAt === "string"
      ? data.site.draftUpdatedAt
      : new Date().toISOString();
  };

  const publish = async (draft: SiteContent): Promise<string> => {
    if (useEditorStore.getState().isDirty) {
      const savedAt = await saveDraft(draft);
      useEditorStore.getState().markSaved(draft, savedAt);
    }
    const res = await fetch(`/api/sites/${siteId}/publish`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error ?? "Could not publish portfolio");
    }
    if (typeof data.publicUrl !== "string" || !data.publicUrl.startsWith("/p/")) {
      throw new Error("Publish succeeded but the public link was invalid");
    }
    toast.success(`Published to ${data.publicUrl}`);
    return data.publicUrl;
  };

  return (
    <EditorWorkspace
      initial={initial}
      onSaveDraft={saveDraft}
      onPublish={publish}
      renderImageUpload={(onUploaded) => (
        <CloudinaryUploadButton onUploaded={onUploaded} />
      )}
    />
  );
}
