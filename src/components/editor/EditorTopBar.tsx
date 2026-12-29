"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useStore } from "zustand";
import {
  ArrowLeft,
  Check,
  CloudUpload,
  Eye,
  Loader2,
  Monitor,
  Redo2,
  RotateCcw,
  Save,
  Smartphone,
  Undo2,
  AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { EditorMode } from "@/lib/schema";
import { cn, formatDate } from "@/lib/utils";
import { selectFutureCount, selectPastCount, useEditorStore } from "@/store/editorStore";
import type { ViewportMode } from "./types";

interface EditorTopBarProps {
  viewport: ViewportMode;
  onViewportChange: (mode: ViewportMode) => void;
  editorMode?: EditorMode;
  onModeChange?: (mode: EditorMode) => void;
  onSave: () => void;
  onDiscard: () => void;
  onPublish: () => void;
  onUndoRedoNotice: (message: string) => void;
}

export function EditorTopBar({
  viewport,
  onViewportChange,
  editorMode = "sections",
  onModeChange,
  onSave,
  onDiscard,
  onPublish,
  onUndoRedoNotice,
}: EditorTopBarProps) {
  const siteId = useEditorStore((s) => s.siteId);
  const slug = useEditorStore((s) => s.slug);
  const previewToken = useEditorStore((s) => s.previewToken);
  const isDirty = useEditorStore((s) => s.isDirty);
  const saveStatus = useEditorStore((s) => s.saveStatus);
  const lastSavedAt = useEditorStore((s) => s.lastSavedAt);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const pastCount = useStore(useEditorStore.temporal, selectPastCount);
  const futureCount = useStore(useEditorStore.temporal, selectFutureCount);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key !== "z" && key !== "y") return;

      const target = event.target as HTMLElement | null;
      // Inside form inputs, preserve native text-level undo/redo.
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const isRedo = key === "y" || (key === "z" && event.shiftKey);
      if (isRedo) {
        if (futureCount === 0) return;
        event.preventDefault();
        redo();
        onUndoRedoNotice("Redid last change");
      } else {
        if (pastCount === 0) return;
        event.preventDefault();
        undo();
        onUndoRedoNotice("Undid last change");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [futureCount, pastCount, redo, undo, onUndoRedoNotice]);

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-[1800px] items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Button asChild variant="ghost" size="icon" aria-label="Back to templates">
            <Link href="/templates">
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <span className="hidden h-6 w-px bg-hairline sm:block" aria-hidden />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-ink sm:text-sm">
              Portfolio Editor
            </p>
            <p className="tabular truncate text-[11px] text-ink-subtle">/p/{slug || "draft"}</p>
          </div>
          <Badge variant={isDirty ? "amber" : "neutral"} className="hidden shrink-0 md:inline-flex">
            {isDirty ? "Unsaved changes" : "Draft synced"}
          </Badge>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="flex items-center rounded-lg border border-hairline bg-canvas p-0.5" role="group" aria-label="Undo and redo">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              disabled={pastCount === 0}
              onClick={() => {
                undo();
                onUndoRedoNotice("Undid last change");
              }}
              aria-label={`Undo (${pastCount} available), Ctrl or Cmd+Z`}
              title="Undo (Ctrl/Cmd+Z)"
            >
              <Undo2 className="h-4 w-4" aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              disabled={futureCount === 0}
              onClick={() => {
                redo();
                onUndoRedoNotice("Redid last change");
              }}
              aria-label={`Redo (${futureCount} available), Ctrl or Cmd+Shift+Z`}
              title="Redo (Ctrl/Cmd+Shift+Z)"
            >
              <Redo2 className="h-4 w-4" aria-hidden />
            </Button>
          </div>

          {onModeChange && (
            <div
              className="hidden items-center rounded-lg border border-hairline bg-canvas p-0.5 md:flex"
              role="group"
              aria-label="Editor mode"
            >
              <Button
                type="button"
                variant={editorMode === "sections" ? "subtle" : "ghost"}
                size="sm"
                className="h-8 px-2.5 text-[12px]"
                aria-pressed={editorMode === "sections"}
                onClick={() => onModeChange("sections")}
              >
                Sections
              </Button>
              <Button
                type="button"
                variant={editorMode === "canvas" ? "subtle" : "ghost"}
                size="sm"
                className="h-8 px-2.5 text-[12px]"
                aria-pressed={editorMode === "canvas"}
                onClick={() => onModeChange("canvas")}
              >
                Free-form
              </Button>
            </div>
          )}

          <div className="hidden items-center rounded-lg border border-hairline bg-canvas p-0.5 lg:flex" role="group" aria-label="Preview width">
            <Button
              type="button"
              variant={viewport === "desktop" ? "subtle" : "ghost"}
              size="icon"
              className="h-8 w-8"
              onClick={() => onViewportChange("desktop")}
              aria-label="Desktop viewport"
              aria-pressed={viewport === "desktop"}
              title="Desktop viewport"
            >
              <Monitor className="h-4 w-4" aria-hidden />
            </Button>
            <Button
              type="button"
              variant={viewport === "mobile" ? "subtle" : "ghost"}
              size="icon"
              className="h-8 w-8"
              onClick={() => onViewportChange("mobile")}
              aria-label="375px mobile viewport"
              aria-pressed={viewport === "mobile"}
              title="375px mobile viewport"
            >
              <Smartphone className="h-4 w-4" aria-hidden />
            </Button>
          </div>

          <div
            className="hidden min-w-0 items-center gap-1.5 text-[11px] text-ink-subtle xl:flex"
            aria-live="polite"
          >
            {saveStatus === "saving" ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-dark" aria-hidden />
                <span>Saving…</span>
              </>
            ) : saveStatus === "error" ? (
              <>
                <AlertTriangle className="h-3.5 w-3.5 text-amber-ink" aria-hidden />
                <span>Save failed</span>
              </>
            ) : saveStatus === "saved" && lastSavedAt ? (
              <>
                <Check className="h-3.5 w-3.5 text-accent-dark" aria-hidden />
                <span className="tabular">Saved {formatDate(lastSavedAt)}</span>
              </>
            ) : (
              <span>{isDirty ? "Changes pending" : "Ready"}</span>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSave}
            disabled={saveStatus === "saving"}
            aria-label="Save draft"
          >
            {saveStatus === "saving" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden />
            )}
            <span className="hidden sm:inline">Save Draft</span>
          </Button>

          {isDirty && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onDiscard}
              aria-label="Discard unsaved changes"
              title="Discard unsaved changes"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">Discard</span>
            </Button>
          )}

          <Button
            asChild
            variant="outline"
            size="sm"
            className={cn(previewToken ? "" : "pointer-events-none opacity-50")}
            aria-label="Open private draft preview"
          >
            <Link
              href={previewToken ? `/preview/${previewToken}` : "#"}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">Preview</span>
            </Link>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onPublish}
            title="Publish flow will be wired in Step 4"
            aria-label="Publish portfolio (available in Step 4)"
          >
            <CloudUpload className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">Publish</span>
          </Button>

          {siteId && <span className="sr-only">Editing site {siteId}</span>}
        </div>
      </div>
    </header>
  );
}
