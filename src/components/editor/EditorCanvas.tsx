"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import {
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { DndContext } from "@dnd-kit/core";
import { RenderSections } from "@/components/sections";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editorStore";
import { SortableSection } from "./SortableSection";
import type { ViewportMode } from "./types";

/**
 * PointerSensor restricted to mouse so TouchSensor exclusively governs touch
 * gestures with a 180ms activation delay — scrolling on mobile never locks.
 */
class MouseOnlyPointerSensor extends PointerSensor {
  static activators = [
    {
      eventName: "onPointerDown" as const,
      handler: ({ nativeEvent: event }: ReactPointerEvent) =>
        event.isPrimary && event.button === 0 && event.pointerType === "mouse",
    },
  ];
}

interface EditorCanvasProps {
  viewport: ViewportMode;
  onDragNotice: (message: string) => void;
}

export function EditorCanvas({ viewport, onDragNotice }: EditorCanvasProps) {
  const draft = useEditorStore((s) => s.draft);
  const selectSection = useEditorStore((s) => s.selectSection);
  const reorderSections = useEditorStore((s) => s.reorderSections);

  const sensors = useSensors(
    useSensor(MouseOnlyPointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    selectSection(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    reorderSections(String(active.id), String(over.id));
    onDragNotice("Section order updated");
  };

  // In the editor, hidden sections stay visible with muted chrome; the shared
  // RenderSections still controls all section visuals and filters `enabled` for
  // published/preview renders.
  const allSections = draft.sections.map((section) => ({ ...section, enabled: true }));

  return (
    <div className="min-h-full bg-canvas px-3 py-5 sm:px-6 sm:py-8">
      <div
        className={cn(
          "mx-auto w-full transition-[max-width] duration-200",
          viewport === "mobile" ? "max-w-[375px]" : "max-w-5xl",
        )}
      >
        {viewport === "mobile" && (
          <div className="mb-3 flex items-center justify-between rounded-lg border border-hairline bg-surface px-3 py-2 text-[11px] text-ink-subtle">
            <span className="tabular font-semibold text-ink">375px mobile frame</span>
            <span>Check horizontal fit</span>
          </div>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => onDragNotice("Reorder cancelled")}
        >
          <SortableContext
            items={draft.sections.map((section) => section.id)}
            strategy={verticalListSortingStrategy}
          >
            <RenderSections
              sections={allSections}
              templateId={draft.templateId}
              className="space-y-5"
              renderItem={(section, content, index) => (
                <SortableSection
                  section={draft.sections[index]}
                  index={index}
                  total={draft.sections.length}
                >
                  {content}
                </SortableSection>
              )}
            />
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
