"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  DndContext,
  KeyboardSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { RenderSections } from "@/components/sections";
import {
  CANVAS_DESKTOP_WIDTH,
  CANVAS_MOBILE_WIDTH,
  type CanvasElement,
  type CanvasViewport,
  type ElementLayout,
} from "@/lib/schema";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editorStore";
import { CanvasElementNode, type ResizeHandle } from "./CanvasElementNode";
import { MouseOnlyPointerSensor, TOUCH_ACTIVATION } from "./sensors";

interface FreeformCanvasProps {
  viewport: CanvasViewport;
  onNotice: (message: string) => void;
}

interface SnapResult {
  x: number;
  y: number;
  verticalGuide?: number;
  horizontalGuide?: number;
}

const GRID = 12;
const SNAP_THRESHOLD = 7;

function snapToNearest(value: number, candidates: number[]): { value: number; guide?: number } {
  let best = Math.round(value / GRID) * GRID;
  let guide: number | undefined;
  let bestDistance = Math.abs(value - best);
  for (const candidate of candidates) {
    const distance = Math.abs(value - candidate);
    if (distance < bestDistance && distance <= SNAP_THRESHOLD) {
      best = candidate;
      guide = candidate;
      bestDistance = distance;
    }
  }
  return { value: Math.max(0, Math.round(best)), guide };
}

export function FreeformCanvas({ viewport, onNotice }: FreeformCanvasProps) {
  const draft = useEditorStore((s) => s.draft);
  const selectedElementId = useEditorStore((s) => s.selectedElementId);
  const selectElement = useEditorStore((s) => s.selectElement);
  const moveResizeElement = useEditorStore((s) => s.moveResizeElement);

  const outerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(CANVAS_DESKTOP_WIDTH);
  const [activePreview, setActivePreview] = useState<{ id: string; layout: ElementLayout } | null>(null);
  const [guides, setGuides] = useState<{ vertical?: number; horizontal?: number }>({});
  const dragStartRef = useRef<ElementLayout | null>(null);
  const resizeCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!outerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width;
      if (next && next > 0) setWidth(next);
    });
    observer.observe(outerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => resizeCleanupRef.current?.(), []);

  const sensors = useSensors(
    useSensor(MouseOnlyPointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: TOUCH_ACTIVATION }),
    useSensor(KeyboardSensor),
  );

  const designWidth = viewport === "mobile" ? CANVAS_MOBILE_WIDTH : CANVAS_DESKTOP_WIDTH;
  const scale = Math.min(1, width / designWidth);
  const offsetX = Math.max(0, (width - designWidth * scale) / 2);

  const computeSnap = useCallback(
    (rawX: number, rawY: number, element: CanvasElement, layout: ElementLayout): SnapResult => {
      const xCandidates = [designWidth / 2, designWidth / 2 - layout.width / 2, 12, designWidth - layout.width - 12];
      const yCandidates: number[] = [24];
      for (const other of draft.elements) {
        if (other.id === element.id) continue;
        const o = other.layout[viewport];
        xCandidates.push(o.x, o.x + o.width / 2, o.x + o.width);
        yCandidates.push(o.y, o.y + o.height / 2, o.y + o.height);
      }
      const sx = snapToNearest(rawX, xCandidates);
      const sy = snapToNearest(rawY, yCandidates);
      return { x: sx.value, y: sy.value, verticalGuide: sx.guide, horizontalGuide: sy.guide };
    },
    [designWidth, draft.elements, viewport],
  );

  const handleDragStart = (event: DragStartEvent) => {
    const id = String(event.active.id);
    const element = draft.elements.find((item) => item.id === id);
    if (!element) return;
    selectElement(id);
    dragStartRef.current = element.layout[viewport];
  };

  const handleDragMove = (event: DragMoveEvent) => {
    const id = String(event.active.id);
    const element = draft.elements.find((item) => item.id === id);
    const start = dragStartRef.current;
    if (!element || !start) return;
    const snapped = computeSnap(
      start.x + event.delta.x / scale,
      start.y + event.delta.y / scale,
      element,
      start,
    );
    setActivePreview({ id, layout: { ...start, x: snapped.x, y: snapped.y } });
    setGuides({ vertical: snapped.verticalGuide, horizontal: snapped.horizontalGuide });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const id = String(event.active.id);
    const preview = activePreview;
    if (preview && preview.id === id && dragStartRef.current) {
      const start = dragStartRef.current;
      if (preview.layout.x !== start.x || preview.layout.y !== start.y) {
        moveResizeElement(id, viewport, { x: preview.layout.x, y: preview.layout.y });
        onNotice("Element moved");
      }
    }
    dragStartRef.current = null;
    setActivePreview(null);
    setGuides({});
  };

  const handleResizeStart = (
    handle: ResizeHandle,
    event: ReactPointerEvent<HTMLButtonElement>,
    element: CanvasElement,
  ) => {
    event.stopPropagation();
    event.preventDefault();
    resizeCleanupRef.current?.();
    selectElement(element.id);
    const start = element.layout[viewport];
    const startPointer = { x: event.clientX, y: event.clientY };

    const beginTracking = () => {
      const onMove = (moveEvent: PointerEvent) => {
        const dx = (moveEvent.clientX - startPointer.x) / scale;
        const dy = (moveEvent.clientY - startPointer.y) / scale;
        let { x, y, width, height } = start;

        if (handle.includes("e")) width = Math.max(24, Math.min(designWidth - x, start.width + dx));
        if (handle.includes("s")) height = Math.max(24, start.height + dy);
        if (handle.includes("w")) {
          const right = start.x + start.width;
          x = Math.max(0, Math.min(right - 24, start.x + dx));
          width = right - x;
        }
        if (handle.includes("n")) {
          const bottom = start.y + start.height;
          y = Math.max(0, Math.min(bottom - 24, start.y + dy));
          height = bottom - y;
        }

        setActivePreview({
          id: element.id,
          layout: {
            ...start,
            x: Math.round(x),
            y: Math.round(y),
            width: Math.round(width),
            height: Math.round(height),
          },
        });
      };

      const onUp = () => {
        cleanup();
        setActivePreview((current) => {
          if (current?.id === element.id && current.layout !== start) {
            moveResizeElement(element.id, viewport, {
              x: current.layout.x,
              y: current.layout.y,
              width: current.layout.width,
              height: current.layout.height,
            });
            onNotice("Element resized");
          }
          return null;
        });
      };

      const cleanup = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        resizeCleanupRef.current = null;
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      resizeCleanupRef.current = cleanup;
    };

    // Touch long-press activation keeps normal scrolling intact on mobile.
    if (event.pointerType === "touch") {
      let cancelled = false;
      const preMove = (moveEvent: PointerEvent) => {
        const moved =
          Math.abs(moveEvent.clientX - startPointer.x) + Math.abs(moveEvent.clientY - startPointer.y) >
          TOUCH_ACTIVATION.tolerance;
        if (moved) {
          cancelled = true;
          clearTimeout(timer);
          window.removeEventListener("pointermove", preMove);
        }
      };
      const timer = window.setTimeout(() => {
        window.removeEventListener("pointermove", preMove);
        if (!cancelled) beginTracking();
      }, TOUCH_ACTIVATION.delay);
      window.addEventListener("pointermove", preMove);
      resizeCleanupRef.current = () => {
        clearTimeout(timer);
        window.removeEventListener("pointermove", preMove);
      };
    } else {
      beginTracking();
    }
  };

  return (
    <div className="min-h-full bg-canvas px-3 py-5 sm:px-6 sm:py-8">
      <div
        className={cn(
          "mx-auto w-full overflow-hidden rounded-xl border border-hairline bg-surface shadow-[0_18px_50px_-40px_rgba(15,23,42,0.35)]",
          viewport === "mobile" ? "max-w-[375px]" : "max-w-5xl",
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-hairline bg-canvas px-3 py-2 text-[11px] text-ink-subtle">
          <span className="tabular font-semibold text-ink">
            Free-form canvas · {viewport === "mobile" ? "375px" : "1200px"} design
          </span>
          <span className="hidden sm:inline">Drag handle · 8-point resize · Double-click text to edit</span>
        </div>

        <div ref={outerRef} className="relative w-full">
          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
            onDragCancel={() => {
              dragStartRef.current = null;
              setActivePreview(null);
              setGuides({});
            }}
          >
            <RenderSections
              mode="canvas"
              templateId={draft.templateId}
              pageStyle={draft.pageStyle}
              elements={draft.elements}
              canvasViewport={viewport}
              canvasMeasuredWidth={width}
              canvasLayoutOverrides={
                activePreview ? { [activePreview.id]: activePreview.layout } : undefined
              }
              onCanvasBackgroundClick={() => {
                selectElement(null);
              }}
              renderCanvasItem={(element, content) => (
                <CanvasElementNode
                  element={element}
                  content={content}
                  viewport={viewport}
                  overrideLayout={activePreview?.id === element.id ? activePreview.layout : null}
                  isSelected={selectedElementId === element.id}
                  onResizeStart={handleResizeStart}
                />
              )}
            />
          </DndContext>

          {guides.vertical !== undefined && (
            <div
              aria-hidden
              className="pointer-events-none absolute top-0 bottom-0 z-[120] w-px bg-accent/80"
              style={{ left: `${guides.vertical * scale + offsetX}px` }}
            />
          )}
          {guides.horizontal !== undefined && (
            <div
              aria-hidden
              className="pointer-events-none absolute left-0 right-0 z-[120] h-px bg-accent/80"
              style={{ top: `${guides.horizontal * scale}px` }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
