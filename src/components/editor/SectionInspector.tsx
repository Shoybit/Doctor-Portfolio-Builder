"use client";

import { useState, type ReactNode } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  type AboutSection,
  type ChamberSection,
  type ContactSection,
  type HeroSection,
  SECTION_LABELS,
  DEFAULT_SECTION_STYLE,
  sectionBackgroundColorSchema,
  type Section,
  type SectionStyle,
  type ServicesSection,
  safeLinkSchema,
  optionalImageUrlSchema,
} from "@/lib/schema";
import { safeHref, telHref } from "@/lib/safety";
import { SECTION_LIBRARY } from "@/lib/section-factory";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editorStore";

interface SectionInspectorProps {
  onClose?: () => void;
  className?: string;
  renderImageUpload?: (onUploaded: (url: string) => void) => ReactNode;
}

export function SectionInspector({ onClose, className, renderImageUpload }: SectionInspectorProps) {
  const [activeTab, setActiveTab] = useState<"content" | "style">("content");
  const section = useEditorStore((s) =>
    s.draft.sections.find((item) => item.id === s.selectedSectionId),
  );
  const toggleSectionEnabled = useEditorStore((s) => s.toggleSectionEnabled);

  if (!section) {
    return (
      <div className={cn("p-5 text-sm text-ink-muted", className)}>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">
          Inspector
        </p>
        <h2 className="mt-1.5 text-base font-semibold text-ink">Select a section</h2>
        <p className="mt-2 text-[13px] leading-6 text-ink-muted">
          Choose any block on the canvas to edit its clinical details, fees and links.
        </p>
      </div>
    );
  }

  const libraryItem = SECTION_LIBRARY.find((item) => item.type === section.type);
  const label = SECTION_LABELS[section.type];

  return (
    <div className={cn("flex h-full flex-col", className)}>
      <div className="flex items-start justify-between gap-3 px-4 pt-5 pb-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">
            Inspector
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-ink">{label}</h2>
            {libraryItem && (
              <span lang="bn" className="font-bengali text-[12px] text-ink-subtle">
                {libraryItem.labelBn}
              </span>
            )}
          </div>
        </div>
        {onClose && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={onClose}
            aria-label="Close inspector"
          >
            <X className="h-4 w-4" aria-hidden />
          </Button>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-y border-hairline bg-canvas px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium text-ink-muted">Visible on public site</span>
          <Badge variant={section.enabled ? "default" : "amber"}>
            {section.enabled ? "Shown" : "Hidden"}
          </Badge>
        </div>
        <Switch
          checked={section.enabled}
          onCheckedChange={() => toggleSectionEnabled(section.id)}
          aria-label={`Show ${label} on public site`}
        />
      </div>

      <div className="grid grid-cols-2 gap-1 border-b border-hairline bg-canvas p-2" role="tablist" aria-label="Section inspector">
        <Button
          type="button"
          role="tab"
          aria-selected={activeTab === "content"}
          variant={activeTab === "content" ? "subtle" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("content")}
        >
          Content
        </Button>
        <Button
          type="button"
          role="tab"
          aria-selected={activeTab === "style"}
          variant={activeTab === "style" ? "subtle" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("style")}
        >
          Section Style
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5" role="tabpanel">
        {activeTab === "style" ? (
          <SectionStyleInspector sectionId={section.id} sectionType={section.type} style={section.style ?? DEFAULT_SECTION_STYLE} />
        ) : (
          <>
            {section.type === "hero" && (
              <HeroInspector section={section} renderImageUpload={renderImageUpload} />
            )}
            {section.type === "about" && <AboutInspector section={section} />}
            {section.type === "chamber" && <ChamberInspector section={section} />}
            {section.type === "services" && <ServicesInspector section={section} />}
            {section.type === "contact" && <ContactInspector section={section} />}
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- Shared field primitives ---------- */

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[11px] text-amber-ink">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[11px] leading-4 text-ink-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  maxLength = 200,
  tabular = false,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  tabular?: boolean;
  hint?: string;
}) {
  return (
    <Field id={id} label={label} hint={hint}>
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className={cn(tabular && "tabular")}
      />
    </Field>
  );
}

function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength = 3000,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  hint?: string;
}) {
  return (
    <Field id={id} label={label} hint={hint}>
      <Textarea
        id={id}
        value={value}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

function LinkField({
  id,
  label,
  value,
  onChange,
  placeholder = "https://…",
  allowEmpty = true,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  allowEmpty?: boolean;
}) {
  const parsed = safeLinkSchema.safeParse(value);
  const error = !parsed.success && (!allowEmpty || value.trim() !== "")
    ? (parsed.error.issues[0]?.message ?? "Invalid link")
    : null;
  return (
    <Field
      id={id}
      label={label}
      error={error}
      hint={value && !error ? "Safe link verified" : "Allowed: https://, tel:, mailto:"}
    >
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : `${id}-hint`}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

function ImageUrlField({
  id,
  value,
  onChange,
  renderUpload,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  renderUpload?: (onUploaded: (url: string) => void) => ReactNode;
}) {
  const parsed = optionalImageUrlSchema.safeParse(value);
  const error = parsed.success ? null : (parsed.error.issues[0]?.message ?? "Invalid image URL");
  return (
    <Field
      id={id}
      label="Portrait image URL (https)"
      error={error}
      hint="Use a Cloudinary https URL, or leave empty for a monogram."
    >
      <div className="space-y-2">
        <Input
          id={id}
          value={value}
          placeholder="https://res.cloudinary.com/…"
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
        {renderUpload?.(onChange)}
      </div>
    </Field>
  );
}

function PhoneField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const href = telHref(value);
  return (
    <Field
      id={id}
      label={label}
      hint={value ? (href ? `Links as ${href}` : "Enter a phone number with at least 6 digits") : "Optional"}
    >
      <Input
        id={id}
        value={value}
        placeholder="+880 1711 000000"
        maxLength={50}
        className="tabular"
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

function EmailField({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const valid = Boolean(value && safeHref(`mailto:${value}`));
  return (
    <Field
      id={id}
      label="Email address"
      error={value && !valid ? "Enter a valid email address" : null}
      hint="Displayed as a mailto: link"
    >
      <Input
        id={id}
        value={value}
        placeholder="chamber@example.org"
        maxLength={160}
        aria-invalid={Boolean(value && !valid)}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

function SectionColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const parsed = sectionBackgroundColorSchema.safeParse(value);
  const pickerValue = /^#[\da-fA-F]{6}$/.test(value)
    ? value
    : /^#[\da-fA-F]{3}$/.test(value)
      ? `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`
      : "#0f766e";
  return (
    <Field
      id={id}
      label={label}
      error={parsed.success ? null : "Use a valid hex, rgb/rgba or transparent color."}
    >
      <div className="flex min-w-0 items-center gap-2">
        <input
          type="color"
          value={pickerValue}
          aria-label={`${label} picker`}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-11 shrink-0 cursor-pointer rounded border border-hairline bg-surface p-1"
        />
        <Input
          id={id}
          value={value}
          maxLength={40}
          aria-invalid={!parsed.success}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </Field>
  );
}

function SectionStyleInspector({
  sectionId,
  sectionType,
  style,
}: {
  sectionId: string;
  sectionType: Section["type"];
  style: SectionStyle;
}) {
  const updateSectionStyle = useEditorStore((s) => s.updateSectionStyle);
  const update = (patch: Partial<SectionStyle>) => updateSectionStyle(sectionId, patch);
  const layoutOptions: Array<{ value: SectionStyle["layoutVariant"]; label: string }> = [
    { value: "default", label: "Left layout" },
    { value: "reversed", label: "Right layout" },
    { value: "stacked", label: "Stacked" },
  ];

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="section-bg-type">Background preset</Label>
        <select
          id="section-bg-type"
          value={style.bgType}
          onChange={(event) => update({ bgType: event.target.value as SectionStyle["bgType"] })}
          className="h-10 w-full rounded-lg border border-hairline bg-surface px-3 text-sm"
        >
          <option value="default">Template default</option>
          <option value="solid">Solid color</option>
          <option value="gradient">Soft gradient</option>
        </select>
      </div>
      {style.bgType === "solid" && (
        <SectionColorField
          id="section-bg-color"
          label="Background color"
          value={style.bgColor}
          onChange={(bgColor) => update({ bgColor })}
        />
      )}
      {style.bgType === "gradient" && (
        <>
          <SectionColorField
            id="section-gradient-from"
            label="Gradient start"
            value={style.gradientFrom}
            onChange={(gradientFrom) => update({ gradientFrom })}
          />
          <SectionColorField
            id="section-gradient-to"
            label="Gradient end"
            value={style.gradientTo}
            onChange={(gradientTo) => update({ gradientTo })}
          />
        </>
      )}

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-ink">Content placement</legend>
        <div className="grid grid-cols-3 gap-1">
          {layoutOptions.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant={style.layoutVariant === option.value ? "subtle" : "outline"}
              aria-pressed={style.layoutVariant === option.value}
              onClick={() => update({ layoutVariant: option.value })}
              className="px-2 text-xs"
            >
              {option.label}
            </Button>
          ))}
        </div>
        <p className="text-[11px] leading-4 text-ink-subtle">
          Left / right swaps the main content columns on wide screens.
        </p>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-ink">Text alignment</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["left", "center"] as const).map((textAlign) => (
            <Button
              key={textAlign}
              type="button"
              variant={style.textAlign === textAlign ? "subtle" : "outline"}
              aria-pressed={style.textAlign === textAlign}
              onClick={() => update({ textAlign })}
            >
              {textAlign === "left" ? "Left" : "Center"}
            </Button>
          ))}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <Label htmlFor="section-padding">Vertical spacing</Label>
        <select
          id="section-padding"
          value={style.paddingY}
          onChange={(event) => update({ paddingY: event.target.value as SectionStyle["paddingY"] })}
          className="h-10 w-full rounded-lg border border-hairline bg-surface px-3 text-sm"
        >
          <option value="sm">Compact</option>
          <option value="md">Comfortable</option>
          <option value="lg">Spacious</option>
        </select>
      </div>

      {sectionType === "services" && (
        <div className="space-y-1.5">
          <Label htmlFor="section-columns">Service card columns</Label>
          <select
            id="section-columns"
            value={style.columns}
            onChange={(event) => update({ columns: Number(event.target.value) as SectionStyle["columns"] })}
            className="h-10 w-full rounded-lg border border-hairline bg-surface px-3 text-sm"
          >
            <option value={1}>1 column</option>
            <option value={2}>2 columns</option>
            <option value={3}>3 columns</option>
          </select>
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => updateSectionStyle(sectionId, { ...DEFAULT_SECTION_STYLE })}
      >
        Reset section style
      </Button>
    </div>
  );
}

function LanguageField({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  return (
    <Field
      id="section-languages"
      label="Languages (comma separated)"
      hint="Supports বাংলা and English."
    >
      <Input
        id="section-languages"
        value={value.join(", ")}
        maxLength={300}
        onChange={(event) =>
          onChange(
            event.target.value
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
              .slice(0, 8),
          )
        }
      />
    </Field>
  );
}

function RepeatableItems<T extends object>({
  title,
  items,
  onAdd,
  onRemove,
  onChange,
  onMove,
  itemLabel,
  renderFields,
  max = 12,
}: {
  title: string;
  items: T[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onChange: (index: number, patch: Partial<T>) => void;
  onMove: (from: number, to: number) => void;
  itemLabel: (item: T, index: number) => string;
  renderFields: (item: T, index: number, update: (patch: Partial<T>) => void) => ReactNode;
  max?: number;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-accent-dark uppercase">
          {title}
        </p>
        <Button
          type="button"
          variant="subtle"
          size="sm"
          className="h-7 px-2 text-[11px]"
          disabled={items.length >= max}
          onClick={onAdd}
        >
          <Plus className="h-3 w-3" aria-hidden />
          Add
        </Button>
      </div>

      {items.map((item, index) => (
        <div
          key={index}
          className="space-y-3 rounded-lg border border-hairline bg-canvas p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="tabular truncate text-[12px] font-semibold text-ink">
              {String(index + 1).padStart(2, "0")} · {itemLabel(item, index) || "Untitled"}
            </span>
            <div className="flex shrink-0 items-center">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={index === 0}
                onClick={() => onMove(index, index - 1)}
                aria-label={`Move ${title} item ${index + 1} up`}
              >
                <ArrowUp className="h-3 w-3" aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={index === items.length - 1}
                onClick={() => onMove(index, index + 1)}
                aria-label={`Move ${title} item ${index + 1} down`}
              >
                <ArrowDown className="h-3 w-3" aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => onRemove(index)}
                aria-label={`Remove ${title} item ${index + 1}`}
              >
                <Trash2 className="h-3 w-3 hover:text-red-700" aria-hidden />
              </Button>
            </div>
          </div>
          <Separator />
          {renderFields(item, index, (patch) => onChange(index, patch))}
        </div>
      ))}
    </div>
  );
}

/* ---------- Per-section typed editors ---------- */

function HeroInspector({
  section,
  renderImageUpload,
}: {
  section: HeroSection;
  renderImageUpload?: (onUploaded: (url: string) => void) => ReactNode;
}) {
  const update = useEditorStore((s) => s.updateSectionData);
  const set = (patch: Partial<HeroSection["data"]>) => update<"hero">(section.id, patch);
  const d = section.data;

  return (
    <div className="space-y-4">
      <TextField id="hero-name" label="Doctor name" value={d.doctorName} onChange={(doctorName) => set({ doctorName })} maxLength={120} />
      <TextField id="hero-credentials" label="Credentials" value={d.credentials} onChange={(credentials) => set({ credentials })} maxLength={180} placeholder="MBBS, FCPS (Medicine)" />
      <TextField id="hero-specialty" label="Specialty" value={d.specialty} onChange={(specialty) => set({ specialty })} maxLength={120} />
      <TextField id="hero-bmdc" label="BMDC registration number" value={d.bmdcNumber} onChange={(bmdcNumber) => set({ bmdcNumber })} maxLength={60} tabular />
      <TextAreaField id="hero-tagline" label="Tagline" value={d.tagline} onChange={(tagline) => set({ tagline })} rows={2} maxLength={240} />
      <TextAreaField id="hero-bio" label="Short bio" value={d.bio} onChange={(bio) => set({ bio })} rows={4} maxLength={600} />
      <ImageUrlField
        id="hero-photo"
        value={d.photoUrl}
        onChange={(photoUrl) => set({ photoUrl })}
        renderUpload={renderImageUpload}
      />
      <TextField id="hero-location" label="Location" value={d.location} onChange={(location) => set({ location })} maxLength={140} />
      <LanguageField value={d.languages} onChange={(languages) => set({ languages })} />
      <Separator />
      <TextField id="hero-cta-label" label="Button label" value={d.ctaLabel} onChange={(ctaLabel) => set({ ctaLabel })} maxLength={60} placeholder="View Chamber Hours" />
      <LinkField id="hero-cta-href" label="Button link" value={d.ctaHref} onChange={(ctaHref) => set({ ctaHref })} placeholder="#chamber or https://…" />
    </div>
  );
}

function AboutInspector({ section }: { section: AboutSection }) {
  const update = useEditorStore((s) => s.updateSectionData);
  const set = (patch: Partial<AboutSection["data"]>) => update<"about">(section.id, patch);
  const d = section.data;

  const patchList = <K extends "education" | "experience">(
    key: K,
    index: number,
    patch: Partial<AboutSection["data"][K][number]>,
  ) => {
    const next = [...d[key]];
    next[index] = { ...next[index], ...patch };
    set({ [key]: next } as Partial<AboutSection["data"]>);
  };

  return (
    <div className="space-y-5">
      <TextField id="about-heading" label="Heading" value={d.heading} onChange={(heading) => set({ heading })} />
      <TextAreaField
        id="about-body"
        label="Biography"
        value={d.body}
        onChange={(body) => set({ body })}
        rows={7}
        hint="Separate paragraphs with a blank line."
      />
      <LanguageField value={d.languages} onChange={(languages) => set({ languages })} />

      <RepeatableItems
        title="Education & Training"
        items={d.education}
        max={12}
        onAdd={() => set({ education: [...d.education, { degree: "", institution: "", year: "" }] })}
        onRemove={(index) => set({ education: d.education.filter((_, i) => i !== index) })}
        onChange={(index, patch) => patchList("education", index, patch)}
        onMove={(from, to) => set({ education: arrayMove(d.education, from, to) })}
        itemLabel={(item) => item.degree}
        renderFields={(item, index, patch) => (
          <div className="space-y-2.5">
            <TextField id={`edu-degree-${index}`} label="Degree" value={item.degree} onChange={(degree) => patch({ degree })} />
            <TextField id={`edu-inst-${index}`} label="Institution" value={item.institution} onChange={(institution) => patch({ institution })} />
            <TextField id={`edu-year-${index}`} label="Year" value={item.year} onChange={(year) => patch({ year })} maxLength={30} tabular />
          </div>
        )}
      />

      <RepeatableItems
        title="Clinical Experience"
        items={d.experience}
        max={12}
        onAdd={() => set({ experience: [...d.experience, { role: "", institution: "", period: "" }] })}
        onRemove={(index) => set({ experience: d.experience.filter((_, i) => i !== index) })}
        onChange={(index, patch) => patchList("experience", index, patch)}
        onMove={(from, to) => set({ experience: arrayMove(d.experience, from, to) })}
        itemLabel={(item) => item.role}
        renderFields={(item, index, patch) => (
          <div className="space-y-2.5">
            <TextField id={`exp-role-${index}`} label="Role" value={item.role} onChange={(role) => patch({ role })} />
            <TextField id={`exp-inst-${index}`} label="Institution" value={item.institution} onChange={(institution) => patch({ institution })} />
            <TextField id={`exp-period-${index}`} label="Period" value={item.period} onChange={(period) => patch({ period })} maxLength={60} tabular />
          </div>
        )}
      />
    </div>
  );
}

function ChamberInspector({ section }: { section: ChamberSection }) {
  const update = useEditorStore((s) => s.updateSectionData);
  const reorderSectionItems = useEditorStore((s) => s.reorderSectionItems);
  const set = (patch: Partial<ChamberSection["data"]>) => update<"chamber">(section.id, patch);
  const d = section.data;

  return (
    <div className="space-y-5">
      <TextField id="chamber-heading" label="Heading" value={d.heading} onChange={(heading) => set({ heading })} />
      <TextAreaField id="chamber-intro" label="Intro" value={d.intro} onChange={(intro) => set({ intro })} rows={2} maxLength={500} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField id="chamber-fee" label="New consultation fee" value={d.consultationFee} onChange={(consultationFee) => set({ consultationFee })} maxLength={80} tabular placeholder="৳ 1,200" />
        <TextField id="chamber-followup" label="Follow-up fee" value={d.followUpFee} onChange={(followUpFee) => set({ followUpFee })} maxLength={80} tabular placeholder="৳ 800" />
      </div>
      <TextAreaField id="chamber-note" label="Appointment note (amber highlight)" value={d.appointmentNote} onChange={(appointmentNote) => set({ appointmentNote })} rows={3} maxLength={400} />

      <RepeatableItems
        title="Chambers & Hours"
        items={d.chambers}
        max={6}
        onAdd={() =>
          set({
            chambers: [
              ...d.chambers,
              { name: "", address: "", days: "", hours: "", phone: "", mapUrl: "", notes: "" },
            ],
          })
        }
        onRemove={(index) => set({ chambers: d.chambers.filter((_, i) => i !== index) })}
        onChange={(index, patch) => {
          const next = [...d.chambers];
          next[index] = { ...next[index], ...patch };
          set({ chambers: next });
        }}
        onMove={(from, to) => reorderSectionItems(section.id, "chambers", from, to)}
        itemLabel={(item) => item.name}
        renderFields={(item, index, patch) => (
          <div className="space-y-2.5">
            <TextField id={`ch-name-${index}`} label="Chamber name" value={item.name} onChange={(name) => patch({ name })} />
            <TextField id={`ch-address-${index}`} label="Address" value={item.address} onChange={(address) => patch({ address })} maxLength={300} />
            <TextField id={`ch-days-${index}`} label="Days" value={item.days} onChange={(days) => patch({ days })} maxLength={120} tabular />
            <TextField id={`ch-hours-${index}`} label="Hours" value={item.hours} onChange={(hours) => patch({ hours })} maxLength={120} tabular placeholder="05:00 PM – 09:00 PM" />
            <PhoneField id={`ch-phone-${index}`} label="Phone" value={item.phone} onChange={(phone) => patch({ phone })} />
            <LinkField id={`ch-map-${index}`} label="Directions link" value={item.mapUrl} onChange={(mapUrl) => patch({ mapUrl })} placeholder="https://maps.google.com/…" />
            <TextAreaField id={`ch-notes-${index}`} label="Notes" value={item.notes} onChange={(notes) => patch({ notes })} rows={2} maxLength={300} />
          </div>
        )}
      />
    </div>
  );
}

function ServicesInspector({ section }: { section: ServicesSection }) {
  const update = useEditorStore((s) => s.updateSectionData);
  const reorderSectionItems = useEditorStore((s) => s.reorderSectionItems);
  const set = (patch: Partial<ServicesSection["data"]>) => update<"services">(section.id, patch);
  const d = section.data;

  return (
    <div className="space-y-5">
      <TextField id="services-heading" label="Heading" value={d.heading} onChange={(heading) => set({ heading })} />
      <TextAreaField id="services-intro" label="Intro" value={d.intro} onChange={(intro) => set({ intro })} rows={2} maxLength={500} />

      <RepeatableItems
        title="Services"
        items={d.items}
        max={12}
        onAdd={() => set({ items: [...d.items, { title: "", description: "", duration: "", fee: "" }] })}
        onRemove={(index) => set({ items: d.items.filter((_, i) => i !== index) })}
        onChange={(index, patch) => {
          const next = [...d.items];
          next[index] = { ...next[index], ...patch };
          set({ items: next });
        }}
        onMove={(from, to) => reorderSectionItems(section.id, "services", from, to)}
        itemLabel={(item) => item.title}
        renderFields={(item, index, patch) => (
          <div className="space-y-2.5">
            <TextField id={`svc-title-${index}`} label="Title" value={item.title} onChange={(title) => patch({ title })} />
            <TextAreaField id={`svc-desc-${index}`} label="Description" value={item.description} onChange={(description) => patch({ description })} rows={2} maxLength={500} />
            <div className="grid grid-cols-2 gap-2">
              <TextField id={`svc-duration-${index}`} label="Duration" value={item.duration} onChange={(duration) => patch({ duration })} maxLength={60} tabular />
              <TextField id={`svc-fee-${index}`} label="Fee" value={item.fee} onChange={(fee) => patch({ fee })} maxLength={80} tabular />
            </div>
          </div>
        )}
      />
    </div>
  );
}

function ContactInspector({ section }: { section: ContactSection }) {
  const update = useEditorStore((s) => s.updateSectionData);
  const set = (patch: Partial<ContactSection["data"]>) => update<"contact">(section.id, patch);
  const d = section.data;

  return (
    <div className="space-y-4">
      <TextField id="contact-heading" label="Heading" value={d.heading} onChange={(heading) => set({ heading })} />
      <TextAreaField id="contact-intro" label="Intro" value={d.intro} onChange={(intro) => set({ intro })} rows={2} maxLength={500} />
      <PhoneField id="contact-phone" label="Phone" value={d.phone} onChange={(phone) => set({ phone })} />
      <PhoneField id="contact-whatsapp" label="WhatsApp" value={d.whatsapp} onChange={(whatsapp) => set({ whatsapp })} />
      <EmailField id="contact-email" value={d.email} onChange={(email) => set({ email })} />
      <TextField id="contact-address" label="Address" value={d.address} onChange={(address) => set({ address })} maxLength={300} />
      <LinkField id="contact-website" label="Website" value={d.website} onChange={(website) => set({ website })} placeholder="https://…" />
      <TextField id="contact-hours" label="Contact hours" value={d.hours} onChange={(hours) => set({ hours })} maxLength={160} tabular />
      <TextAreaField
        id="contact-emergency"
        label="Emergency disclaimer (amber highlight)"
        value={d.emergencyNote}
        onChange={(emergencyNote) => set({ emergencyNote })}
        rows={3}
        maxLength={400}
      />
      {d.website && !safeHref(d.website) && (
        <p className="text-[11px] text-amber-ink" role="alert">
          Unsafe website links are never rendered on the public portfolio.
        </p>
      )}
    </div>
  );
}
