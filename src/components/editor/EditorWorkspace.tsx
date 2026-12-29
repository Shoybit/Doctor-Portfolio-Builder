"use client";

import { useCallback, useEffect, useState } from "react";
import { Layers3, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SiteContentSchema } from "@/lib/schema";
import { useEditorStore } from "@/store/editorStore";
import { EditorCanvas } from "./EditorCanvas";
import { EditorTopBar } from "./EditorTopBar";
import { SectionInspector } from "./SectionInspector";
import { SectionLibrary } from "./SectionLibrary";
import type { EditorWorkspaceProps, ViewportMode } from "./types";

export function EditorWorkspace({
  initial,
  onSaveDraft,
  onPublish,
  renderImageUpload,
}: EditorWorkspaceProps) {
  const hydrate = useEditorStore((s) => s.hydrate);
  const draft = useEditorStore((s) => s.draft);
  const setSaveStatus = useEditorStore((s) => s.setSaveStatus);
  const markSaved = useEditorStore((s) => s.markSaved);

  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [mobilePanel, setMobilePanel] = useState<"library" | "inspector" | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  useEffect(() => {
    hydrate(initial);
  }, [hydrate, initial]);

  const announce = useCallback((message: string) => {
    setLiveMessage(message);
    toast(message);
  }, []);

  const handleSave = useCallback(async () => {
    const snapshot = useEditorStore.getState().draft;
    const parsed = SiteContentSchema.safeParse(snapshot);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Draft needs attention before saving";
      setSaveStatus("error", message);
      toast.error(message);
      return;
    }

    setSaveStatus("saving");
    try {
      let savedAt: string | undefined;
      if (onSaveDraft) {
        const result = await onSaveDraft(parsed.data);
        if (typeof result === "string") savedAt = result;
      } else {
        // Step 3 stub: local-only save until Step 4 wires the ownership-guarded PATCH API.
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      markSaved(snapshot, savedAt);
      announce(onSaveDraft ? "Draft saved" : "Draft saved locally (API wiring in Step 4)");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save draft";
      setSaveStatus("error", message);
      toast.error(message);
    }
  }, [announce, markSaved, onSaveDraft, setSaveStatus]);

  const handlePublish = useCallback(async () => {
    if (onPublish) {
      try {
        await onPublish(useEditorStore.getState().draft);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Publish failed");
      }
      return;
    }
    announce("Publishing will be enabled once authentication and the publish API are wired in Step 4");
  }, [announce, onPublish]);

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-canvas">
      <EditorTopBar
        viewport={viewport}
        onViewportChange={setViewport}
        onSave={handleSave}
        onPublish={handlePublish}
        onUndoRedoNotice={announce}
      />

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>

      {/* Mobile / tablet panel switcher */}
      <div className="flex items-center gap-2 border-b border-hairline bg-surface px-3 py-2 xl:hidden">
        <Button
          type="button"
          variant={mobilePanel === "library" ? "subtle" : "outline"}
          size="sm"
          className="min-w-0 flex-1"
          aria-expanded={mobilePanel === "library"}
          onClick={() => setMobilePanel((current) => (current === "library" ? null : "library"))}
        >
          <Layers3 className="h-4 w-4" aria-hidden />
          Sections
        </Button>
        <Button
          type="button"
          variant={mobilePanel === "inspector" ? "subtle" : "outline"}
          size="sm"
          className="min-w-0 flex-1"
          aria-expanded={mobilePanel === "inspector"}
          onClick={() => setMobilePanel((current) => (current === "inspector" ? null : "inspector"))}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          Inspector
        </Button>
      </div>

      {mobilePanel && (
        <div className="max-h-[60vh] overflow-y-auto border-b border-hairline bg-surface xl:hidden">
          {mobilePanel === "library" ? (
            <SectionLibrary />
          ) : (
            <SectionInspector
              onClose={() => setMobilePanel(null)}
              renderImageUpload={renderImageUpload}
            />
          )}
        </div>
      )}

      <div className="flex min-h-0 w-full flex-1 items-stretch">
        <aside className="hidden w-64 shrink-0 border-r border-hairline bg-surface xl:block" aria-label="Section library">
          <SectionLibrary />
        </aside>

        <main className="min-w-0 flex-1" aria-label="Portfolio canvas">
          <EditorCanvas viewport={viewport} onDragNotice={announce} />
        </main>

        <aside className="hidden w-80 shrink-0 border-l border-hairline bg-surface xl:block" aria-label="Section inspector">
          <SectionInspector renderImageUpload={renderImageUpload} />
        </aside>
      </div>

      <span className="sr-only">{draft.sections.length} sections in draft</span>
    </div>
  );
}
