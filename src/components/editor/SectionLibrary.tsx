"use client";

import { Plus, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { SECTION_LIBRARY } from "@/lib/section-factory";
import { slugSchema, TEMPLATE_IDS, type TemplateId } from "@/lib/schema";
import { TEMPLATE_META } from "@/lib/templates";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editorStore";

interface SectionLibraryProps {
  className?: string;
}

export function SectionLibrary({ className }: SectionLibraryProps) {
  const sections = useEditorStore((s) => s.draft.sections);
  const templateId = useEditorStore((s) => s.draft.templateId);
  const slug = useEditorStore((s) => s.draft.slug);
  const title = useEditorStore((s) => s.draft.title);
  const addSection = useEditorStore((s) => s.addSection);
  const setDraft = useEditorStore((s) => s.setDraft);
  const setTemplate = useEditorStore((s) => s.setTemplate);

  const slugValid = slugSchema.safeParse(slug).success;
  const atLimit = sections.length >= 20;

  return (
    <div className={cn("flex h-full flex-col overflow-y-auto", className)}>
      <div className="px-4 pt-5 pb-4">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">
          Section Library
        </p>
        <h2 className="mt-1.5 text-base font-semibold tracking-tight text-ink">
          Build your portfolio
        </h2>
        <p className="mt-1 text-[12px] leading-5 text-ink-muted">
          <span lang="bn" className="font-bengali">সেকশন যোগ করুন</span> · Add and arrange blocks.
        </p>
      </div>

      <Separator />

      <div className="space-y-2 p-3">
        {SECTION_LIBRARY.map((item) => (
          <button
            key={item.type}
            type="button"
            disabled={atLimit}
            onClick={() => addSection(item.type)}
            className="group flex w-full items-start justify-between gap-2 rounded-lg border border-hairline bg-surface px-3 py-2.5 text-left transition-colors hover:border-accent/40 hover:bg-accent-soft/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="text-[13px] font-semibold text-ink">{item.labelEn}</span>
                <span lang="bn" className="font-bengali text-[12px] text-ink-subtle">
                  {item.labelBn}
                </span>
              </span>
              <span className="mt-0.5 block text-[11px] leading-4 text-ink-subtle">
                {item.description}
              </span>
            </span>
            <Plus
              className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark transition-transform group-hover:scale-110"
              aria-hidden
            />
          </button>
        ))}
        {atLimit && (
          <p className="px-1 text-[11px] text-amber-ink">
            Maximum of 20 sections reached.
          </p>
        )}
      </div>

      <Separator />

      <div className="space-y-4 p-4">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
          Site Settings
        </p>

        <div className="space-y-1.5">
          <Label htmlFor="editor-template">Visual template</Label>
          <select
            id="editor-template"
            value={templateId}
            onChange={(event) => setTemplate(event.target.value as TemplateId)}
            className="flex h-9 w-full min-w-0 rounded-lg border border-hairline bg-surface px-3 text-[13px] font-medium text-ink focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent/25"
          >
            {TEMPLATE_IDS.map((id) => {
              const meta = TEMPLATE_META.find((item) => item.id === id);
              return (
                <option key={id} value={id}>
                  {meta?.name ?? id}
                </option>
              );
            })}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="editor-title">Site title</Label>
          <Input
            id="editor-title"
            value={title}
            maxLength={120}
            onChange={(event) => setDraft({ ...useEditorStore.getState().draft, title: event.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="editor-slug">Public slug</Label>
            <Badge variant={slugValid ? "default" : "amber"}>
              {slugValid ? "Valid" : "Invalid"}
            </Badge>
          </div>
          <div className="flex items-center rounded-lg border border-hairline bg-canvas focus-within:border-accent">
            <span className="tabular shrink-0 pl-3 text-[12px] text-ink-subtle">/p/</span>
            <Input
              id="editor-slug"
              value={slug}
              maxLength={60}
              aria-invalid={!slugValid}
              onChange={(event) =>
                setDraft({
                  ...useEditorStore.getState().draft,
                  slug: event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                })
              }
              className="border-0 bg-transparent focus-visible:outline-0"
            />
          </div>
          {!slugValid && (
            <p className="text-[11px] text-amber-ink" role="alert">
              3–60 lowercase letters, numbers or hyphens; reserved names are blocked.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
