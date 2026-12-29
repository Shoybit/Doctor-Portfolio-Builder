"use client";

import { useCallback, useEffect, useState } from "react";
import { Layers3, LayoutTemplate, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SiteContentSchema, type EditorMode } from "@/lib/schema";
import { useEditorStore } from "@/store/editorStore";
import { CanvasAddBar } from "./CanvasAddBar";
import { EditorCanvas } from "./EditorCanvas";
import { EditorTopBar } from "./EditorTopBar";
import { ElementInspector } from "./ElementInspector";
import { FreeformCanvas } from "./FreeformCanvas";
import { PageStylePanel } from "./PageStylePanel";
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
  const setEditorMode = useEditorStore((s) => s.setEditorMode);
  const setSaveStatus = useEditorStore((s) => s.setSaveStatus);
  const markSaved = useEditorStore((s) => s.markSaved);

  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [mobilePanel, setMobilePanel] = useState<"primary" | "secondary" | null>(null);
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
    announce("Publishing will be enabled once authentication and the publish API are wired");
  }, [announce, onPublish]);

  const handleModeChange = useCallback(
    (mode: EditorMode) => {
      setEditorMode(mode);
      announce(
        mode === "canvas"
          ? "Switched to free-form canvas"
          : "Switched to section-list editor",
      );
    },
    [announce, setEditorMode],
  );

  const isCanvas = draft.mode === "canvas";
  const canvasViewport = viewport === "mobile" ? "mobile" : "desktop";

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-canvas">
      <EditorTopBar
        viewport={viewport}
        onViewportChange={setViewport}
        editorMode={draft.mode}
        onModeChange={handleModeChange}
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
          variant={mobilePanel === "primary" ? "subtle" : "outline"}
          size="sm"
          className="min-w-0 flex-1"
          aria-expanded={mobilePanel === "primary"}
          onClick={() => setMobilePanel((current) => (current === "primary" ? null : "primary"))}
        >
          <Layers3 className="h-4 w-4" aria-hidden />
          {isCanvas ? "Add / Element" : "Sections"}
        </Button>
        <Button
          type="button"
          variant={mobilePanel === "secondary" ? "subtle" : "outline"}
          size="sm"
          className="min-w-0 flex-1"
          aria-expanded={mobilePanel === "secondary"}
          onClick={() => setMobilePanel((current) => (current === "secondary" ? null : "secondary"))}
        >
          {isCanvas ? <LayoutTemplate className="h-4 w-4" aria-hidden /> : <SlidersHorizontal className="h-4 w-4" aria-hidden />}
          {isCanvas ? "Page Style" : "Inspector"}
        </Button>
      </div>

      {mobilePanel && (
        <div className="max-h-[60vh] overflow-y-auto border-b border-hairline bg-surface xl:hidden">
          {isCanvas ? (
            mobilePanel === "primary" ? (
              <div>
                <CanvasAddBar onNotice={announce} renderImageUpload={renderImageUpload} />
                <div className="border-t border-hairline">
                  <ElementInspector
                    viewport={canvasViewport}
                    renderImageUpload={renderImageUpload}
                    onClose={() => setMobilePanel(null)}
                  />
                </div>
              </div>
            ) : (
              <PageStylePanel onNotice={announce} renderImageUpload={renderImageUpload} />
            )
          ) : mobilePanel === "primary" ? (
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
        <aside className="hidden w-64 shrink-0 flex-col border-r border-hairline bg-surface xl:flex" aria-label={isCanvas ? "Add elements and element inspector" : "Section library"}>
          {isCanvas ? (
            <>
              <div className="max-h-[45%] overflow-y-auto border-b border-hairline">
                <CanvasAddBar onNotice={announce} renderImageUpload={renderImageUpload} />
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">
                <ElementInspector
                  viewport={canvasViewport}
                  renderImageUpload={renderImageUpload}
                />
              </div>
            </>
          ) : (
            <SectionLibrary />
          )}
        </aside>

        <main className="min-w-0 flex-1" aria-label="Portfolio canvas">
          {isCanvas ? (
            <FreeformCanvas viewport={canvasViewport} onNotice={announce} />
          ) : (
            <EditorCanvas viewport={viewport} onDragNotice={announce} />
          )}
        </main>

        <aside className="hidden w-80 shrink-0 border-l border-hairline bg-surface xl:block" aria-label={isCanvas ? "Page design" : "Section inspector"}>
          {isCanvas ? (
            <PageStylePanel onNotice={announce} renderImageUpload={renderImageUpload} />
          ) : (
            <SectionInspector renderImageUpload={renderImageUpload} />
          )}
        </aside>
      </div>

      <span className="sr-only">
        {isCanvas
          ? `${draft.elements.length} canvas elements in draft`
          : `${draft.sections.length} sections in draft`}
      </span>
    </div>
  );
}
