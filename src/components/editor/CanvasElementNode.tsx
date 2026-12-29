"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { useDraggable } from "@dnd-kit/core";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  GripVertical,
  Lock,
  Trash2,
  Unlock,
} from "lucide-react";
import type { CanvasElement, CanvasViewport, ElementLayout } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editorStore";
import { TOUCH_ACTIVATION } from "./sensors";

export type ResizeHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

const HANDLES: Array<{ key: ResizeHandle; className: string; cursor: string }> = [
  { key: "nw", className: "-top-1.5 -left-1.5", cursor: "nwse-resize" },
  { key: "n", className: "-top-1.5 left-1/2 -translate-x-1/2", cursor: "ns-resize" },
  { key: "ne", className: "-top-1.5 -right-1.5", cursor: "nesw-resize" },
  { key: "e", className: "top-1/2 -right-1.5 -translate-y-1/2", cursor: "ew-resize" },
  { key: "se", className: "-bottom-1.5 -right-1.5", cursor: "nwse-resize" },
  { key: "s", className: "-bottom-1.5 left-1/2 -translate-x-1/2", cursor: "ns-resize" },
  { key: "sw", className: "-bottom-1.5 -left-1.5", cursor: "nesw-resize" },
  { key: "w", className: "top-1/2 -left-1.5 -translate-y-1/2", cursor: "ew-resize" },
];

function getInlineField(element: CanvasElement): { key: string; value: string; multiline: boolean } | null {
  switch (element.type) {
    case "heading":
    case "text":
      return { key: "text", value: element.content.text, multiline: element.type === "text" };
    case "button":
      return { key: "label", value: element.content.label, multiline: false };
    case "doctor-card":
      return { key: "name", value: element.content.name, multiline: false };
    case "chamber-box":
      return { key: "heading", value: element.content.heading, multiline: false };
    case "box":
      return { key: "text", value: element.content.text, multiline: true };
    case "hero-banner":
    case "video-banner":
      return { key: "heading", value: element.content.heading, multiline: false };
    default:
      return null;
  }
}

interface CanvasElementNodeProps {
  element: CanvasElement;
  content: ReactNode;
  viewport: CanvasViewport;
  overrideLayout?: ElementLayout | null;
  isSelected: boolean;
  onResizeStart: (handle: ResizeHandle, event: ReactPointerEvent<HTMLButtonElement>, element: CanvasElement) => void;
}

export function CanvasElementNode({
  element,
  content,
  viewport,
  overrideLayout,
  isSelected,
  onResizeStart,
}: CanvasElementNodeProps) {
  const selectElement = useEditorStore((s) => s.selectElement);
  const updateCanvasElementContent = useEditorStore((s) => s.updateCanvasElementContent);
  const duplicateCanvasElement = useEditorStore((s) => s.duplicateCanvasElement);
  const deleteCanvasElement = useEditorStore((s) => s.deleteCanvasElement);
  const bringForward = useEditorStore((s) => s.bringForward);
  const sendBackward = useEditorStore((s) => s.sendBackward);
  const moveResizeElement = useEditorStore((s) => s.moveResizeElement);

  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState("");
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  const layout = overrideLayout ?? element.layout[viewport];
  const locked = layout.locked;

  const { attributes, listeners, setActivatorNodeRef } = useDraggable({
    id: element.id,
    disabled: locked || editing,
  });

  const inline = getInlineField(element);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const startEditing = () => {
    if (locked || !inline) return;
    setDraftText(inline.value);
    setEditing(true);
  };

  const commitEditing = () => {
    if (!inline) return;
    if (draftText.trim()) {
      updateCanvasElementContent(element.id, { [inline.key]: draftText.trim() });
    }
    setEditing(false);
  };

  return (
    <div
      className={cn(
        "group relative h-full w-full rounded-[inherit]",
        isSelected && "outline-2 outline-offset-2 outline-accent",
        !isSelected && "hover:outline-1 hover:outline-offset-2 hover:outline-accent/40",
      )}
      onClick={(event) => {
        event.stopPropagation();
        if (!editing) selectElement(element.id, event.shiftKey);
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
        startEditing();
      }}
      data-element-id={element.id}
      data-element-type={element.type}
    >
      {content}

      {isSelected && !editing && (
        <>
          <div
            className="absolute -top-11 left-0 z-50 flex items-center gap-0.5 rounded-lg border border-hairline bg-surface p-1 shadow-md"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              ref={setActivatorNodeRef}
              type="button"
              {...attributes}
              {...listeners}
              disabled={locked}
              aria-label={`Drag ${element.type} element. Press Space to move with arrow keys.`}
              title={locked ? "Unlock to move" : "Drag to move (Space + arrows for keyboard)"}
              className="flex h-7 w-7 cursor-grab items-center justify-center rounded-md text-ink-subtle hover:bg-canvas hover:text-accent-dark disabled:cursor-not-allowed disabled:opacity-40 active:cursor-grabbing"
            >
              <GripVertical className="h-4 w-4" aria-hidden />
            </button>
            <span className="hidden px-1 text-[10px] font-semibold tracking-wide text-ink-subtle uppercase sm:inline">
              {element.name || element.type}
            </span>
            <ToolbarButton label="Duplicate" onClick={() => duplicateCanvasElement(element.id)}>
              <Copy className="h-3.5 w-3.5" aria-hidden />
            </ToolbarButton>
            <ToolbarButton label="Bring forward" onClick={() => bringForward(element.id)}>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden />
            </ToolbarButton>
            <ToolbarButton label="Send backward" onClick={() => sendBackward(element.id)}>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden />
            </ToolbarButton>
            <ToolbarButton
              label={locked ? "Unlock element" : "Lock element"}
              onClick={() =>
                moveResizeElement(element.id, viewport, {
                  locked: !locked,
                })
              }
            >
              {locked ? <Lock className="h-3.5 w-3.5" aria-hidden /> : <Unlock className="h-3.5 w-3.5" aria-hidden />}
            </ToolbarButton>
            <ToolbarButton label="Delete element" danger onClick={() => deleteCanvasElement(element.id)}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
            </ToolbarButton>
          </div>

          {!locked &&
            HANDLES.map((handle) => (
              <button
                key={handle.key}
                type="button"
                aria-label={`Resize ${handle.key}`}
                className={cn(
                  "absolute z-50 h-3 w-3 touch-none rounded-[2px] border border-accent-dark bg-white shadow-xs",
                  handle.className,
                )}
                style={{ cursor: handle.cursor }}
                onPointerDown={(event) => onResizeStart(handle.key, event, element)}
              />
            ))}
        </>
      )}

      {editing && inline && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-white/95 p-1"
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
        >
          {inline.multiline ? (
            <textarea
              ref={inputRef as React.RefObject<HTMLTextAreaElement>}
              value={draftText}
              rows={4}
              aria-label="Edit text on canvas"
              className="h-full w-full resize-none rounded-md border-2 border-[#0f766e] bg-white/95 p-2 text-inherit shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-[#0f766e]/30"
              style={{ fontSize: "inherit", fontWeight: "inherit", textAlign: "inherit", color: "inherit" }}
              onChange={(event) => setDraftText(event.target.value)}
              onBlur={commitEditing}
              onKeyDown={(event) => {
                if (event.key === "Escape") setEditing(false);
                if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) commitEditing();
              }}
            />
          ) : (
            <input
              ref={inputRef as React.RefObject<HTMLInputElement>}
              value={draftText}
              aria-label="Edit text on canvas"
              className="h-full w-full rounded-md border-2 border-[#0f766e] bg-white/95 p-2 text-inherit shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-[#0f766e]/30"
              style={{ fontSize: "inherit", fontWeight: "inherit", textAlign: "inherit", color: "inherit" }}
              onChange={(event) => setDraftText(event.target.value)}
              onBlur={commitEditing}
              onKeyDown={(event) => {
                if (event.key === "Escape") setEditing(false);
                if (event.key === "Enter") commitEditing();
              }}
            />
          )}
        </div>
      )}

      <span className="sr-only">
        {TOUCH_ACTIVATION.delay}ms touch activation; double-click to edit text
      </span>
    </div>
  );
}

function ToolbarButton({
  label,
  onClick,
  danger = false,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-md text-ink-subtle hover:bg-canvas hover:text-accent-dark",
        danger && "hover:text-red-700",
      )}
    >
      {children}
    </button>
  );
}
