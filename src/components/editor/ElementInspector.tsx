"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  CANVAS_ELEMENT_LABELS,
  cloudinaryImageUrlSchema,
  colorSchema,
  safeLinkSchema,
  type CanvasElement,
  type CanvasViewport,
} from "@/lib/schema";
import { safeHref, telHref } from "@/lib/safety";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editorStore";

interface ElementInspectorProps {
  viewport: CanvasViewport;
  renderImageUpload?: (onUploaded: (url: string) => void) => ReactNode;
  onClose?: () => void;
  className?: string;
}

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
        <p role="alert" className="text-[11px] text-amber-ink">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11px] leading-4 text-ink-subtle">{hint}</p>
      ) : null}
    </div>
  );
}

function ColorInput({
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
  const valid = colorSchema.safeParse(value).success;
  const swatch = /^#[0-9a-fA-F]{6}$/.test(value)
    ? value
    : /^#[0-9a-fA-F]{3}$/.test(value)
      ? `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`
      : "#0f172a";
  return (
    <Field
      id={id}
      label={label}
      error={valid ? null : "Use hex, rgb/rgba or transparent"}
    >
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={swatch}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`${label} picker`}
          className="h-9 w-10 shrink-0 cursor-pointer rounded border border-hairline bg-surface p-1"
        />
        <Input id={id} value={value} maxLength={40} aria-invalid={!valid} onChange={(event) => onChange(event.target.value)} />
      </div>
    </Field>
  );
}

function LinkInput({
  id,
  label,
  value,
  onChange,
  placeholder = "https://…",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const valid = safeLinkSchema.safeParse(value).success;
  return (
    <Field
      id={id}
      label={label}
      error={valid ? null : "Links must start with https://, tel:, mailto: or #anchor"}
      hint={value && valid ? "Safe link verified" : "Allowed: https://, tel:, mailto:, #anchor"}
    >
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        aria-invalid={!valid}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

function CloudinaryInput({
  id,
  label,
  value,
  onChange,
  renderImageUpload,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  renderImageUpload?: (onUploaded: (url: string) => void) => ReactNode;
}) {
  const valid = cloudinaryImageUrlSchema.safeParse(value).success;
  return (
    <Field
      id={id}
      label={label}
      error={valid ? null : "Use a https://res.cloudinary.com/ URL"}
    >
      <div className="space-y-2">
        <Input
          id={id}
          value={value}
          placeholder="https://res.cloudinary.com/…"
          aria-invalid={!valid}
          onChange={(event) => onChange(event.target.value)}
        />
        {renderImageUpload?.(onChange)}
      </div>
    </Field>
  );
}

export function ElementInspector({
  viewport,
  renderImageUpload,
  onClose,
  className,
}: ElementInspectorProps) {
  const element = useEditorStore((s) =>
    s.draft.elements.find((item) => item.id === s.selectedElementId),
  );
  const updateCanvasElement = useEditorStore((s) => s.updateCanvasElement);
  const updateCanvasElementContent = useEditorStore((s) => s.updateCanvasElementContent);
  const moveResizeElement = useEditorStore((s) => s.moveResizeElement);
  const duplicateCanvasElement = useEditorStore((s) => s.duplicateCanvasElement);
  const deleteCanvasElement = useEditorStore((s) => s.deleteCanvasElement);

  if (!element) {
    return (
      <div className={cn("p-5 text-sm text-ink-muted", className)}>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">
          Element Inspector
        </p>
        <h2 className="mt-1.5 text-base font-semibold text-ink">Select an element</h2>
        <p className="mt-2 text-[13px] leading-6 text-ink-muted">
          Click any element on the canvas to edit its text, colors, borders, safe links and position.
        </p>
      </div>
    );
  }

  const layout = element.layout[viewport];
  const setLayout = (patch: Partial<typeof layout>) => moveResizeElement(element.id, viewport, patch);
  const setStyle = (patch: Partial<CanvasElement["style"]>) =>
    updateCanvasElement(element.id, { style: patch });
  const setContent = (patch: Record<string, unknown>) =>
    updateCanvasElementContent(element.id, patch);

  return (
    <div className={cn("flex h-full flex-col", className)}>
      <div className="flex items-start justify-between gap-3 px-4 pt-5 pb-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">
            Element Inspector
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-ink">
              {CANVAS_ELEMENT_LABELS[element.type]}
            </h2>
            <Badge variant="neutral">{viewport}</Badge>
          </div>
        </div>
        {onClose && (
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={onClose} aria-label="Close inspector">
            <X className="h-4 w-4" aria-hidden />
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-y border-hairline bg-canvas px-4 py-2">
        <Button type="button" variant="outline" size="sm" className="h-7 px-2 text-[11px]" onClick={() => duplicateCanvasElement(element.id)}>
          Duplicate
        </Button>
        <Button type="button" variant="outline" size="sm" className="h-7 px-2 text-[11px] text-red-700" onClick={() => deleteCanvasElement(element.id)}>
          Delete
        </Button>
        <span className="ml-auto text-[11px] text-ink-subtle">Layer {layout.zIndex}</span>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
        {/* Layout */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-accent-dark uppercase">
            Position & Size ({viewport})
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["x", "X"],
                ["y", "Y"],
                ["width", "Width"],
                ["height", "Height"],
                ["zIndex", "Layer"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="space-y-1">
                <Label htmlFor={`el-${key}`}>{label}</Label>
                <Input
                  id={`el-${key}`}
                  type="number"
                  min={key === "zIndex" ? 0 : key === "width" || key === "height" ? 24 : 0}
                  value={layout[key]}
                  className="tabular"
                  onChange={(event) => {
                    const parsed = Number(event.target.value);
                    if (Number.isFinite(parsed)) setLayout({ [key]: parsed });
                  }}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Locked</span>
            <Switch checked={layout.locked} onCheckedChange={(locked) => setLayout({ locked })} aria-label="Lock element" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Hidden on {viewport}</span>
            <Switch checked={layout.hidden} onCheckedChange={(hidden) => setLayout({ hidden })} aria-label={`Hide on ${viewport}`} />
          </div>
        </div>

        <Separator />

        {/* Style */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-accent-dark uppercase">
            Style
          </p>
          <ColorInput id="el-fill" label="Fill" value={element.style.fill} onChange={(fill) => setStyle({ fill })} />
          <ColorInput id="el-text-color" label="Text color" value={element.style.textColor} onChange={(textColor) => setStyle({ textColor })} />
          <ColorInput id="el-border-color" label="Border color" value={element.style.borderColor} onChange={(borderColor) => setStyle({ borderColor })} />
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="el-font-size">Font size</Label>
              <Input
                id="el-font-size"
                type="number"
                min={10}
                max={96}
                value={element.style.fontSize}
                className="tabular"
                onChange={(event) => setStyle({ fontSize: Math.max(10, Math.min(96, Number(event.target.value) || 10)) })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="el-weight">Weight</Label>
              <select
                id="el-weight"
                value={element.style.fontWeight}
                onChange={(event) => setStyle({ fontWeight: event.target.value as CanvasElement["style"]["fontWeight"] })}
                className="flex h-9 w-full rounded-lg border border-hairline bg-surface px-2 text-[13px]"
              >
                <option value="400">Regular</option>
                <option value="500">Medium</option>
                <option value="600">Semibold</option>
                <option value="700">Bold</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="el-radius">Radius</Label>
              <Input
                id="el-radius"
                type="number"
                min={0}
                max={80}
                value={element.style.borderRadius}
                className="tabular"
                onChange={(event) => setStyle({ borderRadius: Math.max(0, Math.min(80, Number(event.target.value) || 0)) })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="el-padding">Padding</Label>
              <Input
                id="el-padding"
                type="number"
                min={0}
                max={80}
                value={element.style.padding}
                className="tabular"
                onChange={(event) => setStyle({ padding: Math.max(0, Math.min(80, Number(event.target.value) || 0)) })}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Text align</Label>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-hairline bg-canvas p-1">
              {(["left", "center", "right"] as const).map((align) => (
                <button
                  key={align}
                  type="button"
                  aria-pressed={element.style.textAlign === align}
                  onClick={() => setStyle({ textAlign: align })}
                  className={cn(
                    "h-7 rounded-md text-[12px] font-medium capitalize",
                    element.style.textAlign === align
                      ? "bg-surface text-accent-dark shadow-xs"
                      : "text-ink-muted hover:text-ink",
                  )}
                >
                  {align}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Soft shadow</span>
            <Switch checked={element.style.shadow} onCheckedChange={(shadow) => setStyle({ shadow })} aria-label="Enable soft shadow" />
          </div>
        </div>

        <Separator />

        {/* Content */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-accent-dark uppercase">
            Content
          </p>

          {element.type === "heading" && (
            <>
              <Field id="c-heading" label="Heading text">
                <Textarea id="c-heading" rows={2} value={element.content.text} maxLength={200} onChange={(event) => setContent({ text: event.target.value })} />
              </Field>
              <div className="space-y-1.5">
                <Label htmlFor="c-level">Semantic level</Label>
                <select
                  id="c-level"
                  value={element.content.level}
                  onChange={(event) => setContent({ level: event.target.value })}
                  className="flex h-9 w-full rounded-lg border border-hairline bg-surface px-3 text-[13px]"
                >
                  <option value="h1">H1</option>
                  <option value="h2">H2</option>
                </select>
              </div>
            </>
          )}

          {element.type === "text" && (
            <Field id="c-text" label="Paragraph" hint="Blank line separates paragraphs.">
              <Textarea id="c-text" rows={6} value={element.content.text} maxLength={3000} onChange={(event) => setContent({ text: event.target.value })} />
            </Field>
          )}

          {element.type === "doctor-card" && (
            <>
              <Field id="c-name" label="Doctor name">
                <Input id="c-name" value={element.content.name} maxLength={120} onChange={(event) => setContent({ name: event.target.value })} />
              </Field>
              <Field id="c-credentials" label="Credentials">
                <Input id="c-credentials" value={element.content.credentials} maxLength={180} onChange={(event) => setContent({ credentials: event.target.value })} />
              </Field>
              <Field id="c-specialty" label="Specialty">
                <Input id="c-specialty" value={element.content.specialty} maxLength={140} onChange={(event) => setContent({ specialty: event.target.value })} />
              </Field>
              <Field id="c-bmdc" label="BMDC registration number">
                <Input id="c-bmdc" value={element.content.bmdcNumber} maxLength={60} className="tabular" onChange={(event) => setContent({ bmdcNumber: event.target.value })} />
              </Field>
              <Field id="c-bio" label="Short bio">
                <Textarea id="c-bio" rows={4} value={element.content.bio} maxLength={600} onChange={(event) => setContent({ bio: event.target.value })} />
              </Field>
              <Field id="c-langs" label="Languages (comma separated)">
                <Input id="c-langs" value={element.content.languages.join(", ")} onChange={(event) => setContent({ languages: event.target.value.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 8) })} />
              </Field>
              <CloudinaryInput
                id="c-photo"
                label="Portrait photo URL"
                value={element.content.photoUrl}
                onChange={(photoUrl) => setContent({ photoUrl })}
                renderImageUpload={renderImageUpload}
              />
            </>
          )}

          {element.type === "image" && (
            <>
              <CloudinaryInput
                id="c-src"
                label="Image URL"
                value={element.content.src}
                onChange={(src) => setContent({ src })}
                renderImageUpload={renderImageUpload}
              />
              <Field id="c-alt" label="Alt text">
                <Input id="c-alt" value={element.content.alt} maxLength={160} onChange={(event) => setContent({ alt: event.target.value })} />
              </Field>
            </>
          )}

          {element.type === "button" && (
            <>
              <Field id="c-label" label="Button label">
                <Input id="c-label" value={element.content.label} maxLength={80} onChange={(event) => setContent({ label: event.target.value })} />
              </Field>
              <LinkInput id="c-href" label="Button link" value={element.content.href} onChange={(href) => setContent({ href })} placeholder="https://… or tel:+880…" />
            </>
          )}

          {element.type === "chamber-box" && (
            <>
              <Field id="c-ch-heading" label="Heading">
                <Input id="c-ch-heading" value={element.content.heading} maxLength={120} onChange={(event) => setContent({ heading: event.target.value })} />
              </Field>
              <Field id="c-ch-address" label="Address">
                <Input id="c-ch-address" value={element.content.address} maxLength={300} onChange={(event) => setContent({ address: event.target.value })} />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field id="c-ch-days" label="Days">
                  <Input id="c-ch-days" value={element.content.days} maxLength={120} className="tabular" onChange={(event) => setContent({ days: event.target.value })} />
                </Field>
                <Field id="c-ch-hours" label="Hours">
                  <Input id="c-ch-hours" value={element.content.hours} maxLength={120} className="tabular" onChange={(event) => setContent({ hours: event.target.value })} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field id="c-ch-fee" label="Fee">
                  <Input id="c-ch-fee" value={element.content.fee} maxLength={80} className="tabular" onChange={(event) => setContent({ fee: event.target.value })} />
                </Field>
                <Field
                  id="c-ch-phone"
                  label="Phone"
                  hint={element.content.phone ? (telHref(element.content.phone) ? "Links as tel:" : "Enter 6+ digits") : undefined}
                >
                  <Input id="c-ch-phone" value={element.content.phone} maxLength={50} className="tabular" onChange={(event) => setContent({ phone: event.target.value })} />
                </Field>
              </div>
              <Field id="c-ch-note" label="Appointment note">
                <Textarea id="c-ch-note" rows={3} value={element.content.note} maxLength={400} onChange={(event) => setContent({ note: event.target.value })} />
              </Field>
              <LinkInput id="c-ch-map" label="Directions link" value={element.content.mapUrl} onChange={(mapUrl) => setContent({ mapUrl })} placeholder="https://maps.google.com/…" />
              {element.content.mapUrl && !safeHref(element.content.mapUrl) && (
                <p role="alert" className="text-[11px] text-amber-ink">
                  Unsafe directions links are never rendered.
                </p>
              )}
            </>
          )}

          {element.type === "divider" && (
            <p className="text-[12px] leading-6 text-ink-subtle">
              A quiet hairline rule. Adjust its width, position and border color above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
