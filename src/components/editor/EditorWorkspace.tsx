"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Copy, Layers3, LayoutTemplate, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteContentSchema, slugSchema, type EditorMode } from "@/lib/schema";
import { useEditorStore } from "@/store/editorStore";
import { CanvasAddBar } from "./CanvasAddBar";
import { EditorCanvas } from "./EditorCanvas";
import { EditorTopBar } from "./EditorTopBar";
import { ElementInspector } from "./ElementInspector";
import { FreeformCanvas } from "./FreeformCanvas";
import { PageStylePanel } from "./PageStylePanel";
import { SectionInspector } from "./SectionInspector";
import { SectionLibrary } from "./SectionLibrary";
import { LayersPanel } from "./LayersPanel";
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
  const setDraft = useEditorStore((s) => s.setDraft);
  const discardUnsavedChanges = useEditorStore((s) => s.discardUnsavedChanges);
  const isDirty = useEditorStore((s) => s.isDirty);
  const setSaveStatus = useEditorStore((s) => s.setSaveStatus);
  const markSaved = useEditorStore((s) => s.markSaved);

  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [mobilePanel, setMobilePanel] = useState<"primary" | "secondary" | null>(null);
  const [canvasRightPanel, setCanvasRightPanel] = useState<"element" | "page" | "layers">("element");
  const [mobileCanvasSecondaryTab, setMobileCanvasSecondaryTab] = useState<"page" | "layers">("page");
  const [liveMessage, setLiveMessage] = useState("");
  const [publishOpen, setPublishOpen] = useState(false);
  const [slugInput, setSlugInput] = useState(initial.draft.slug);
  const [slugCheck, setSlugCheck] = useState<{
    slug: string;
    status: "available" | "taken" | "error";
  } | null>(null);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);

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
        const url = await onPublish(useEditorStore.getState().draft);
        setPublishedUrl(url ?? "");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Publish failed");
      }
      return;
    }
    announce("Publishing will be enabled once authentication and the publish API are wired");
  }, [announce, onPublish]);

  const openPublishReadiness = useCallback(() => {
    setSlugInput(useEditorStore.getState().draft.slug);
    setSlugCheck(null);
    setPublishedUrl(null);
    setPublishOpen(true);
  }, []);

  const handleDiscard = useCallback(() => {
    if (!isDirty || !window.confirm("Discard all unsaved changes and restore the last saved draft? You can undo this action.")) return;
    discardUnsavedChanges();
    announce("Unsaved changes discarded. Use Undo to restore them.");
  }, [announce, discardUnsavedChanges, isDirty]);

  useEffect(() => {
    if (!publishOpen) return;
    const parsedSlug = slugSchema.safeParse(slugInput);
    if (!parsedSlug.success) return;

    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => {
      setSlugCheck(null);
      void fetch(
        `/api/sites/${initial.siteId}/slug-availability?slug=${encodeURIComponent(parsedSlug.data)}`,
        { cache: "no-store", signal: controller.signal },
      )
        .then(async (response) => {
          const data: unknown = await response.json();
          if (!response.ok || typeof data !== "object" || data === null || !("available" in data) || typeof data.available !== "boolean") {
            throw new Error("Could not check slug availability");
          }
          if (active) setSlugCheck({ slug: parsedSlug.data, status: data.available ? "available" : "taken" });
        })
        .catch((error: unknown) => {
          if (active && !(error instanceof DOMException && error.name === "AbortError")) {
            setSlugCheck({ slug: parsedSlug.data, status: "error" });
          }
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [initial.siteId, publishOpen, slugInput]);

  const parsedSlugInput = slugSchema.safeParse(slugInput);
  const slugStatus = !parsedSlugInput.success
    ? "invalid"
    : slugCheck?.slug === parsedSlugInput.data
      ? slugCheck.status
      : "checking";

  const copyPublishedUrl = useCallback(async () => {
    if (!publishedUrl) return;
    const absoluteUrl = new URL(publishedUrl, window.location.origin).toString();
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      announce("Public link copied");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not copy the public link");
    }
  }, [announce, publishedUrl]);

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
        onPublish={openPublishReadiness}
        onDiscard={handleDiscard}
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
                <CanvasAddBar onNotice={announce} renderImageUpload={renderImageUpload} viewport={canvasViewport} />
                <div className="border-t border-hairline">
                  <ElementInspector
                    viewport={canvasViewport}
                    renderImageUpload={renderImageUpload}
                    onClose={() => setMobilePanel(null)}
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="flex gap-2 border-b border-hairline bg-canvas p-2">
                  <Button type="button" variant={mobileCanvasSecondaryTab === "page" ? "subtle" : "ghost"} size="sm" onClick={() => setMobileCanvasSecondaryTab("page")}>Page style</Button>
                  <Button type="button" variant={mobileCanvasSecondaryTab === "layers" ? "subtle" : "ghost"} size="sm" onClick={() => setMobileCanvasSecondaryTab("layers")}>Layers</Button>
                </div>
                {mobileCanvasSecondaryTab === "page" ? (
                  <PageStylePanel viewport={canvasViewport} onNotice={announce} renderImageUpload={renderImageUpload} />
                ) : (
                  <LayersPanel viewport={canvasViewport} />
                )}
              </>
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
        <aside className="hidden w-64 shrink-0 flex-col border-r border-hairline bg-surface xl:flex" aria-label={isCanvas ? "Canvas element palette" : "Section library"}>
          {isCanvas ? (
            <CanvasAddBar onNotice={announce} renderImageUpload={renderImageUpload} viewport={canvasViewport} />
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

        <aside className="hidden w-80 shrink-0 border-l border-hairline bg-surface xl:flex xl:flex-col" aria-label={isCanvas ? "Canvas inspector and page design" : "Section inspector"}>
          {isCanvas ? (
            <>
              <div className="grid grid-cols-3 gap-1 border-b border-hairline bg-canvas p-2">
                <Button type="button" variant={canvasRightPanel === "element" ? "subtle" : "ghost"} size="sm" className="min-h-10" onClick={() => setCanvasRightPanel("element")}>
                  Selected item
                </Button>
                <Button type="button" variant={canvasRightPanel === "page" ? "subtle" : "ghost"} size="sm" className="min-h-10" onClick={() => setCanvasRightPanel("page")}>
                  Page background
                </Button>
                <Button type="button" variant={canvasRightPanel === "layers" ? "subtle" : "ghost"} size="sm" className="min-h-10" onClick={() => setCanvasRightPanel("layers")}>
                  Layers
                </Button>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">
                {canvasRightPanel === "element" ? (
                  <ElementInspector viewport={canvasViewport} renderImageUpload={renderImageUpload} />
                ) : canvasRightPanel === "page" ? (
                  <PageStylePanel viewport={canvasViewport} onNotice={announce} renderImageUpload={renderImageUpload} />
                ) : (
                  <LayersPanel viewport={canvasViewport} />
                )}
              </div>
            </>
          ) : (
            <SectionInspector renderImageUpload={renderImageUpload} />
          )}
        </aside>
      </div>

      {publishOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !publishedUrl) setPublishOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="publish-readiness-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-hairline bg-surface p-5 shadow-2xl sm:p-6"
          >
            <h2 id="publish-readiness-title" className="text-lg font-semibold text-ink">
              {publishedUrl ? "Your portfolio is live" : "Publish readiness"}
            </h2>
            {!publishedUrl ? (
              <>
                <p className="mt-1 text-sm leading-6 text-ink-subtle">Review these details before your public page goes live.</p>
                <div className="mt-5 space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="publish-title" className="text-sm font-medium text-ink">Portfolio title / doctor name</label>
                    <Input id="publish-title" value={draft.title} readOnly aria-readonly="true" />
                    <p className={`text-xs ${draft.title.trim() ? "text-emerald-700" : "text-amber-800"}`}>
                      {draft.title.trim() ? "Title is ready" : "Add a portfolio title before publishing"}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="publish-slug" className="text-sm font-medium text-ink">Public page address</label>
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 text-xs text-ink-subtle">/p/</span>
                      <Input id="publish-slug" value={slugInput} maxLength={60} onChange={(event) => setSlugInput(event.target.value)} />
                    </div>
                    <p role="status" className={`text-xs ${slugStatus === "available" ? "text-emerald-700" : slugStatus === "taken" || slugStatus === "invalid" || slugStatus === "error" ? "text-amber-800" : "text-ink-subtle"}`}>
                      {slugStatus === "checking" ? "Checking address…" : slugStatus === "available" ? "This address is available" : slugStatus === "taken" ? "This address is already in use" : slugStatus === "invalid" ? "Use 3–60 lowercase letters, numbers, and hyphens" : slugStatus === "error" ? "Could not check availability. Try again." : "Check address availability"}
                    </p>
                  </div>
                  {(() => {
                    const overflowCount = draft.elements.filter((element) => {
                      const layout = element.layout.mobile;
                      return !layout.hidden && (layout.x < 0 || layout.x + layout.width > 375);
                    }).length;
                    return (
                      <div className="rounded-lg border border-hairline bg-canvas p-3 text-sm">
                        <div className="flex items-center gap-2 font-medium text-ink">
                          <CheckCircle2 className="h-4 w-4 text-accent-dark" aria-hidden />
                          375px mobile layout
                        </div>
                        <p className="mt-1 text-xs leading-5 text-ink-subtle">
                          {draft.mode !== "canvas"
                            ? "Section layout will adapt to phone screens."
                            : overflowCount
                              ? `${overflowCount} element${overflowCount === 1 ? "" : "s"} extend beyond the 375px mobile canvas. Review Mobile mode before publishing.`
                              : "No elements extend beyond the 375px mobile canvas."}
                        </p>
                      </div>
                    );
                  })()}
                </div>
                <div className="mt-6 flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setPublishOpen(false)}>Cancel</Button>
                  <Button
                    type="button"
                    disabled={!draft.title.trim() || slugStatus !== "available"}
                    onClick={() => {
                      const parsedSlug = slugSchema.safeParse(slugInput);
                      if (!parsedSlug.success || slugStatus !== "available") return;
                      if (parsedSlug.data !== draft.slug) setDraft({ ...draft, slug: parsedSlug.data });
                      void handlePublish();
                    }}
                  >
                    Publish portfolio
                  </Button>
                </div>
              </>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-sm leading-6 text-ink-subtle">Share the page with patients, or use this link to make a QR code.</p>
                <div className="flex min-w-0 items-center gap-2 rounded-lg border border-hairline bg-canvas p-3">
                  <a className="min-w-0 flex-1 truncate text-sm font-medium text-accent-dark underline" href={publishedUrl} target="_blank" rel="noopener noreferrer">{new URL(publishedUrl, typeof window !== "undefined" ? window.location.origin : "https://example.com").toString()}</a>
                  <Button type="button" variant="outline" size="sm" onClick={() => void copyPublishedUrl()}>
                    <Copy className="h-4 w-4" aria-hidden /> Copy
                  </Button>
                </div>
                <p className="rounded-lg bg-accent/5 p-3 text-xs leading-5 text-ink-subtle">
                  QR hint: paste this public link into your preferred QR-code maker, or share it directly by WhatsApp, email, or SMS.
                </p>
                <div className="flex justify-end">
                  <Button type="button" onClick={() => setPublishOpen(false)}>Done</Button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      <span className="sr-only">
        {isCanvas
          ? `${draft.elements.length} canvas elements in draft`
          : `${draft.sections.length} sections in draft`}
      </span>
    </div>
  );
}
