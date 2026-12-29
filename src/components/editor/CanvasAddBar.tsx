"use client";

import type { DragEvent, ReactNode } from "react";
import {
  AlignLeft,
  Box,
  CalendarClock,
  Heading1,
  Image as ImageIcon,
  Minus,
  MousePointerClick,
  Plus,
  UserRound,
  Video,
} from "lucide-react";
import { CANVAS_ELEMENT_LABELS, type CanvasElementType, type CanvasViewport } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editorStore";

const ITEMS: Array<{
  type: CanvasElementType;
  labelEn: string;
  labelBn: string;
  icon: typeof Heading1;
  hint: string;
}> = [
  { type: "box", labelEn: "Box / Frame", labelBn: "বক্স", icon: Box, hint: "Colored container with optional text" },
  { type: "hero-banner", labelEn: "Hero Banner", labelBn: "হিরো ব্যানার", icon: Heading1, hint: "Heading, introduction and CTA" },
  { type: "video-banner", labelEn: "Video Banner", labelBn: "ভিডিও ব্যানার", icon: Video, hint: "HTTPS or signed Cloudinary video" },
  { type: "text", labelEn: "Text", labelBn: "লেখা", icon: AlignLeft, hint: "Heading or paragraph; double-click to edit" },
  { type: "image", labelEn: "Image", labelBn: "ছবি", icon: ImageIcon, hint: "Cloudinary image with cover / contain fit" },
  { type: "button", labelEn: "Button", labelBn: "বাটন", icon: MousePointerClick, hint: "Safe https:/tel:/mailto: link" },
  { type: "heading", labelEn: "Heading", labelBn: "শিরোনাম", icon: Heading1, hint: "Section title or name" },
  { type: "doctor-card", labelEn: "Name / Role Card", labelBn: "নাম ও পরিচিতি", icon: UserRound, hint: "Credentials, BMDC & portrait" },
  { type: "chamber-box", labelEn: "Chamber Schedule", labelBn: "চেম্বার ও সময়", icon: CalendarClock, hint: "Hours, fee & directions" },
  { type: "divider", labelEn: "Divider", labelBn: "বিভাজক রেখা", icon: Minus, hint: "Quiet hairline rule" },
];

interface CanvasAddBarProps {
  onNotice: (message: string) => void;
  renderImageUpload?: (onUploaded: (url: string) => void) => ReactNode;
  viewport: CanvasViewport;
  className?: string;
}

export function CanvasAddBar({ onNotice, renderImageUpload, viewport, className }: CanvasAddBarProps) {
  const addCanvasElement = useEditorStore((s) => s.addCanvasElement);
  const updateCanvasElement = useEditorStore((s) => s.updateCanvasElement);
  const total = useEditorStore((s) => s.draft.elements.length);

  const handleAdd = (type: CanvasElementType) => {
    if (total >= 60) {
      onNotice("Maximum of 60 canvas elements reached");
      return;
    }
    addCanvasElement(type, { viewport });
    onNotice(`${CANVAS_ELEMENT_LABELS[type]} added`);
  };

  const handleDragStart = (event: DragEvent<HTMLButtonElement>, type: CanvasElementType) => {
    event.dataTransfer.effectAllowed = "copy";
    event.dataTransfer.setData("application/x-canvas-element", type);
    event.dataTransfer.setData("text/plain", type);
  };

  const handleDirectUpload = (url: string) => {
    if (total >= 60) return;
    const id = addCanvasElement("image", { viewport });
    if (id) updateCanvasElement<"image">(id, { content: { src: url } });
    onNotice("Photo element added");
  };

  return (
    <div className={cn("overflow-y-auto", className)}>
      <div className="px-4 pt-5 pb-3">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">
          Add Elements
        </p>
        <h2 className="mt-1.5 text-base font-semibold tracking-tight text-ink">
          Design freely
        </h2>
        <p className="mt-1 text-[12px] leading-5 text-ink-muted">
          <span lang="bn" className="font-bengali">মুক্তভাবে সাজান</span> · Move, resize and layer.
        </p>
        <p className="mt-1 text-[11px] leading-4 text-ink-subtle">Drag onto the canvas or click to add at center.</p>
      </div>

      <div className="space-y-1.5 px-3 pb-4">
        {ITEMS.map((item) => (
          <button
            key={item.type}
            type="button"
            disabled={total >= 60}
            draggable
            onClick={() => handleAdd(item.type)}
            onDragStart={(event) => handleDragStart(event, item.type)}
            className="group flex w-full cursor-grab items-center gap-2.5 rounded-lg border border-hairline bg-surface px-2.5 py-2 text-left transition-colors hover:border-accent/40 hover:bg-accent-soft/40 active:cursor-grabbing disabled:opacity-50"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-canvas text-accent-dark">
              <item.icon className="h-4 w-4" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="text-[13px] font-semibold text-ink">{item.labelEn}</span>
                <span lang="bn" className="font-bengali text-[11px] text-ink-subtle">
                  {item.labelBn}
                </span>
              </span>
              <span className="block truncate text-[11px] text-ink-subtle">{item.hint}</span>
            </span>
            <Plus className="h-3.5 w-3.5 shrink-0 text-ink-subtle group-hover:text-accent-dark" aria-hidden />
          </button>
        ))}
      </div>

      {renderImageUpload && (
        <div className="border-t border-hairline px-4 py-3">
          <p className="mb-2 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            Upload photo to canvas
          </p>
          {renderImageUpload(handleDirectUpload)}
        </div>
      )}
    </div>
  );
}
