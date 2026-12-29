"use client";

import type { ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SECTION_LABELS, type Section } from "@/lib/schema";
import { SECTION_LIBRARY } from "@/lib/section-factory";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editorStore";

interface SortableSectionProps {
  section: Section;
  index: number;
  total: number;
  children: ReactNode;
}

export function SortableSection({ section, index, total, children }: SortableSectionProps) {
  const selectedSectionId = useEditorStore((s) => s.selectedSectionId);
  const selectSection = useEditorStore((s) => s.selectSection);
  const reorderSections = useEditorStore((s) => s.reorderSections);
  const duplicateSection = useEditorStore((s) => s.duplicateSection);
  const removeSection = useEditorStore((s) => s.removeSection);
  const toggleSectionEnabled = useEditorStore((s) => s.toggleSectionEnabled);

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const selected = selectedSectionId === section.id;
  const libraryItem = SECTION_LIBRARY.find((item) => item.type === section.type);
  const label = SECTION_LABELS[section.type];

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "relative rounded-xl border bg-surface transition-shadow",
        selected ? "border-accent ring-2 ring-accent/25" : "border-hairline",
        isDragging && "z-30 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.45)]",
        !section.enabled && "opacity-70",
      )}
      onClick={() => selectSection(section.id)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-xl border-b border-hairline bg-canvas px-2.5 py-2 sm:px-3">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag handle for ${label} section. Press Space to pick up, arrow keys to reorder, Space to drop.`}
            title="Drag to reorder (or Space then arrow keys)"
            className="flex h-8 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md border border-hairline bg-surface text-ink-subtle hover:text-accent-dark active:cursor-grabbing"
            onClick={(event) => event.stopPropagation()}
          >
            <GripVertical className="h-4 w-4" aria-hidden />
          </button>
          <span className="tabular text-[11px] font-semibold text-ink-subtle">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="truncate text-[13px] font-semibold text-ink">{label}</span>
          {libraryItem && (
            <span lang="bn" className="font-bengali hidden text-[12px] text-ink-subtle sm:inline">
              {libraryItem.labelBn}
            </span>
          )}
          {!section.enabled && <Badge variant="amber">Hidden</Badge>}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            disabled={index === 0}
            onClick={(event) => {
              event.stopPropagation();
              const ids = useEditorStore.getState().draft.sections.map((item) => item.id);
              reorderSections(section.id, ids[index - 1] ?? section.id);
            }}
            aria-label={`Move ${label} up`}
            title="Move up"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            disabled={index === total - 1}
            onClick={(event) => {
              event.stopPropagation();
              const ids = useEditorStore.getState().draft.sections.map((item) => item.id);
              reorderSections(section.id, ids[index + 1] ?? section.id);
            }}
            aria-label={`Move ${label} down`}
            title="Move down"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(event) => {
              event.stopPropagation();
              duplicateSection(section.id);
            }}
            aria-label={`Duplicate ${label}`}
            title="Duplicate"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(event) => {
              event.stopPropagation();
              toggleSectionEnabled(section.id);
            }}
            aria-label={section.enabled ? `Hide ${label}` : `Show ${label}`}
            title={section.enabled ? "Hide on public site" : "Show on public site"}
          >
            {section.enabled ? (
              <Eye className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            disabled={total <= 1}
            onClick={(event) => {
              event.stopPropagation();
              removeSection(section.id);
            }}
            aria-label={`Delete ${label}`}
            title={total <= 1 ? "Keep at least one section" : "Delete section"}
          >
            <Trash2 className="h-3.5 w-3.5 text-ink-subtle hover:text-red-700" aria-hidden />
          </Button>
          <Button
            type="button"
            variant={selected ? "subtle" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={(event) => {
              event.stopPropagation();
              selectSection(section.id);
            }}
            aria-label={`Edit ${label} content`}
            title="Edit content"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden />
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-b-xl">{children}</div>
    </div>
  );
}
