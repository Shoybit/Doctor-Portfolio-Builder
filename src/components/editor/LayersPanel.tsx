"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEditorStore } from "@/store/editorStore";
import type { CanvasViewport } from "@/lib/schema";

export function LayersPanel({ viewport }: { viewport: CanvasViewport }) {
  const elements = useEditorStore((state) => state.draft.elements);
  const selectedIds = useEditorStore((state) => state.selectedElementIds);
  const selectElement = useEditorStore((state) => state.selectElement);
  const updateCanvasElement = useEditorStore((state) => state.updateCanvasElement);
  const moveResizeElement = useEditorStore((state) => state.moveResizeElement);
  const bringForward = useEditorStore((state) => state.bringForward);
  const sendBackward = useEditorStore((state) => state.sendBackward);

  const layers = [...elements].sort(
    (first, second) =>
      second.layout[viewport].zIndex - first.layout[viewport].zIndex,
  );

  return (
    <section className="h-full min-h-0 overflow-y-auto p-4" aria-label="Canvas layers">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-ink">Layers</h2>
        <p className="mt-1 text-xs leading-5 text-ink-subtle">
          Select, rename, show, lock, or reorder canvas items.
        </p>
      </div>
      <ul className="space-y-2">
        {layers.map((element) => {
          const layout = element.layout[viewport];
          const selected = selectedIds.includes(element.id);
          return (
            <li
              key={element.id}
              className={`rounded-lg border p-2 ${selected ? "border-accent bg-accent/5" : "border-hairline bg-surface"}`}
            >
              <button
                type="button"
                className="mb-2 w-full truncate text-left text-[11px] font-medium text-ink-subtle"
                onClick={() => selectElement(element.id)}
              >
                {element.type}
              </button>
              <Input
                key={`${element.id}:${element.name}`}
                aria-label={`Rename ${element.type}`}
                defaultValue={element.name}
                maxLength={80}
                onFocus={() => selectElement(element.id)}
                onBlur={(event) => {
                  if (event.currentTarget.value !== element.name) {
                    updateCanvasElement(element.id, { name: event.currentTarget.value });
                  }
                }}
              />
              <div className="mt-2 flex items-center justify-between gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  aria-label={layout.hidden ? "Show layer" : "Hide layer"}
                  onClick={() => moveResizeElement(element.id, viewport, { hidden: !layout.hidden })}
                >
                  {layout.hidden ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  aria-label={layout.locked ? "Unlock layer" : "Lock layer"}
                  onClick={() => moveResizeElement(element.id, viewport, { locked: !layout.locked })}
                >
                  {layout.locked ? <Lock className="h-4 w-4" aria-hidden /> : <Unlock className="h-4 w-4" aria-hidden />}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  aria-label="Bring layer forward"
                  onClick={() => bringForward(element.id)}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  aria-label="Send layer backward"
                  onClick={() => sendBackward(element.id)}
                >
                  <ArrowDown className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      {layers.length === 0 && (
        <p className="rounded-lg border border-dashed border-hairline p-4 text-sm text-ink-subtle">
          Add an item to see it here.
        </p>
      )}
    </section>
  );
}
