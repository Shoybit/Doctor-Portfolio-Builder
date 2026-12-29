"use client";

import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { ArrowDown, ArrowDownToLine, ArrowUp, ArrowUpToLine, Plus, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  CANVAS_ELEMENT_LABELS,
  cloudinaryImageUrlSchema,
  colorSchema,
  safeLinkSchema,
  httpsMediaUrlSchema,
  type CanvasElement,
  type CanvasElementData,
  type CanvasViewport,
  type SiteContent,
} from "@/lib/schema";
import { safeHref, telHref } from "@/lib/safety";
import { cn } from "@/lib/utils";
import { stableSerialize, useEditorStore } from "@/store/editorStore";
import { CloudinaryUploadButton } from "./CloudinaryUploadButton";

interface ElementInspectorProps {
  viewport: CanvasViewport;
  renderImageUpload?: (onUploaded: (url: string) => void) => ReactNode;
  onClose?: () => void;
  className?: string;
}

type InspectorTab = "content" | "style" | "layout";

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
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p role="alert" className="text-[11px] text-amber-ink">{error}</p>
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
    <Field id={id} label={label} error={valid ? null : "Use hex, rgb/rgba or transparent"}>
      <div className="flex min-w-0 items-center gap-2">
        <input
          type="color"
          value={swatch}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`${label} picker`}
          className="h-10 w-11 shrink-0 cursor-pointer rounded border border-hairline bg-surface p-1"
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
      error={valid ? null : "Use https://, tel:, mailto: or a safe #anchor"}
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
    <Field id={id} label={label} error={valid ? null : "Use a https://res.cloudinary.com/ URL"}>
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

const EMPTY_CHAMBER = {
  name: "",
  address: "",
  days: "",
  hours: "",
  fee: "",
  phone: "",
  note: "",
  mapUrl: "",
};
type ChamberData = CanvasElementData<"chamber-box">["chambers"][number];
type CanvasBackdropData = Pick<
  CanvasElementData<"box">,
  | "backgroundType"
  | "backgroundColor"
  | "gradientFrom"
  | "gradientTo"
  | "gradientAngle"
  | "backgroundImageUrl"
  | "backgroundVideoUrl"
  | "backgroundVideoPoster"
  | "overlayTint"
>;

function CanvasBackdropFields({
  idPrefix,
  value,
  onChange,
  renderImageUpload,
}: {
  idPrefix: string;
  value: CanvasBackdropData;
  onChange: (patch: Partial<CanvasBackdropData>) => void;
  renderImageUpload?: (onUploaded: (url: string) => void) => ReactNode;
}) {
  const videoValid = httpsMediaUrlSchema.safeParse(value.backgroundVideoUrl).success;
  return (
    <div className="space-y-4 rounded-lg border border-hairline bg-canvas p-3">
      <Field id={`${idPrefix}-background-type`} label="Background">
        <select
          id={`${idPrefix}-background-type`}
          value={value.backgroundType}
          onChange={(event) => onChange({ backgroundType: event.target.value as CanvasBackdropData["backgroundType"] })}
          className="h-10 w-full min-w-0 rounded-lg border border-hairline bg-surface px-3 text-sm"
        >
          <option value="solid">Solid color</option>
          <option value="gradient">Gradient</option>
          <option value="image">Cloudinary image</option>
          <option value="video">Video background</option>
        </select>
      </Field>
      {value.backgroundType === "solid" && (
        <ColorInput id={`${idPrefix}-background-color`} label="Background color" value={value.backgroundColor} onChange={(backgroundColor) => onChange({ backgroundColor })} />
      )}
      {value.backgroundType === "gradient" && (
        <>
          <ColorInput id={`${idPrefix}-gradient-from`} label="Gradient from" value={value.gradientFrom} onChange={(gradientFrom) => onChange({ gradientFrom })} />
          <ColorInput id={`${idPrefix}-gradient-to`} label="Gradient to" value={value.gradientTo} onChange={(gradientTo) => onChange({ gradientTo })} />
          <Field id={`${idPrefix}-gradient-angle`} label="Gradient angle">
            <Input id={`${idPrefix}-gradient-angle`} type="number" min={0} max={360} value={value.gradientAngle} onChange={(event) => onChange({ gradientAngle: Math.max(0, Math.min(360, Number(event.target.value) || 0)) })} />
          </Field>
        </>
      )}
      {value.backgroundType === "image" && (
        <CloudinaryInput
          id={`${idPrefix}-background-image`}
          label="Background image"
          value={value.backgroundImageUrl}
          onChange={(backgroundImageUrl) => onChange({ backgroundImageUrl })}
          renderImageUpload={renderImageUpload}
        />
      )}
      {value.backgroundType === "video" && (
        <>
          <Field
            id={`${idPrefix}-background-video`}
            label="HTTPS video URL"
            error={videoValid ? null : "Video URL must begin with https://"}
          >
            <Input id={`${idPrefix}-background-video`} value={value.backgroundVideoUrl} placeholder="https://…" aria-invalid={!videoValid} onChange={(event) => onChange({ backgroundVideoUrl: event.target.value })} />
          </Field>
          <CloudinaryUploadButton mediaType="video" label="Upload signed video" onUploaded={(backgroundVideoUrl) => onChange({ backgroundVideoUrl })} />
          <CloudinaryInput
            id={`${idPrefix}-background-poster`}
            label="Poster image (optional)"
            value={value.backgroundVideoPoster}
            onChange={(backgroundVideoPoster) => onChange({ backgroundVideoPoster })}
            renderImageUpload={renderImageUpload}
          />
          <ColorInput id={`${idPrefix}-overlay`} label="Overlay tint" value={value.overlayTint} onChange={(overlayTint) => onChange({ overlayTint })} />
        </>
      )}
    </div>
  );
}

function finishFocusedEdit(before: SiteContent) {
  useEditorStore.temporal.getState().resume();
  const after = useEditorStore.getState().draft;
  if (stableSerialize(before) === stableSerialize(after)) return;
  const history = useEditorStore.temporal.getState();
  useEditorStore.temporal.setState({
    pastStates: [...history.pastStates, { draft: before }].slice(-100),
    futureStates: [],
  });
}

export function ElementInspector({
  viewport,
  renderImageUpload,
  onClose,
  className,
}: ElementInspectorProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>("content");
  const fieldEditSnapshot = useRef<SiteContent | null>(null);
  useEffect(() => () => {
    const before = fieldEditSnapshot.current;
    if (!before) return;
    fieldEditSnapshot.current = null;
    finishFocusedEdit(before);
  }, []);
  const element = useEditorStore((s) =>
    s.draft.elements.find((item) => item.id === s.selectedElementId),
  );
  const draft = useEditorStore((s) => s.draft);
  const updateCanvasElement = useEditorStore((s) => s.updateCanvasElement);
  const updateCanvasElementContent = useEditorStore((s) => s.updateCanvasElementContent);
  const moveResizeElement = useEditorStore((s) => s.moveResizeElement);
  const bringForward = useEditorStore((s) => s.bringForward);
  const sendBackward = useEditorStore((s) => s.sendBackward);
  const bringToFront = useEditorStore((s) => s.bringToFront);
  const sendToBack = useEditorStore((s) => s.sendToBack);
  const duplicateCanvasElement = useEditorStore((s) => s.duplicateCanvasElement);
  const deleteCanvasElement = useEditorStore((s) => s.deleteCanvasElement);

  if (!element) {
    return (
      <div className={cn("p-5 text-sm text-ink-muted", className)}>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">Element Inspector</p>
        <h2 className="mt-1.5 text-base font-semibold text-ink">Select an element</h2>
        <p className="mt-2 text-[13px] leading-6 text-ink-muted">
          Select an element on the canvas to edit its content, style and layout.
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
  const setFill = (fill: string) => {
    setStyle({ fill });
    if (element.type === "box" || element.type === "hero-banner") {
      setContent({ backgroundColor: fill });
    }
  };
  const startFieldEdit = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (!["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || fieldEditSnapshot.current) return;
    fieldEditSnapshot.current = useEditorStore.getState().draft;
    useEditorStore.temporal.getState().pause();
  };
  const finishFieldEdit = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (!["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
    const before = fieldEditSnapshot.current;
    if (!before) return;
    fieldEditSnapshot.current = null;
    finishFocusedEdit(before);
  };
  const setChambers = (chambers: ChamberData[]) => {
    const first = chambers[0] ?? EMPTY_CHAMBER;
    setContent({
      chambers,
      address: first.address,
      days: first.days,
      hours: first.hours,
      fee: first.fee,
      phone: first.phone,
      note: first.note,
      mapUrl: first.mapUrl,
    });
  };
  const defaultChamber = draft.elements.find(
    (item): item is Extract<CanvasElement, { type: "chamber-box" }> => item.type === "chamber-box",
  );
  const contactSection = draft.sections.find(
    (section): section is Extract<SiteContent["sections"][number], { type: "contact" }> =>
      section.type === "contact",
  );
  const contactPhone = defaultChamber?.content.phone || contactSection?.data.phone || "";
  const contactAddress = defaultChamber?.content.address || contactSection?.data.address || "";
  const phoneLink = telHref(contactPhone);
  const whatsappDigits = contactPhone.replace(/\D/g, "");
  const whatsappLink = whatsappDigits.length >= 6 ? safeHref(`https://wa.me/${whatsappDigits}`) : undefined;
  const contactMapLink = safeHref(
    defaultChamber?.content.mapUrl ||
      (contactAddress
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contactAddress)}`
        : ""),
  );

  const tabs: Array<{ key: InspectorTab; label: string }> = [
    { key: "content", label: "Content" },
    { key: "style", label: "Style" },
    { key: "layout", label: "Layout" },
  ];

  return (
    <div className={cn("flex h-full min-w-0 flex-col", className)}>
      <div className="flex items-start justify-between gap-3 px-4 pb-3 pt-5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">Element Inspector</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-ink">{CANVAS_ELEMENT_LABELS[element.type]}</h2>
            <Badge variant="neutral">{viewport}</Badge>
          </div>
        </div>
        {onClose && (
          <Button type="button" variant="ghost" size="icon" className="h-9 w-9 shrink-0" onClick={onClose} aria-label="Close inspector">
            <X className="h-4 w-4" aria-hidden />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1 border-y border-hairline bg-canvas p-2" role="tablist" aria-label="Element settings">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            id={`inspector-tab-${tab.key}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            aria-controls="inspector-panel"
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "min-h-10 rounded-md px-2 text-sm font-semibold",
              activeTab === tab.key ? "bg-surface text-accent-dark shadow-xs" : "text-ink-muted hover:text-ink",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        id="inspector-panel"
        role="tabpanel"
        aria-labelledby={`inspector-tab-${activeTab}`}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4"
        onFocusCapture={startFieldEdit}
        onBlurCapture={finishFieldEdit}
      >
        {activeTab === "content" && (
          <div className="space-y-4">
            <Field id="element-name" label="Layer name">
              <Input id="element-name" value={element.name} maxLength={80} placeholder={CANVAS_ELEMENT_LABELS[element.type]} onChange={(event) => updateCanvasElement(element.id, { name: event.target.value })} />
            </Field>

            {element.type === "heading" && (
              <>
                <Field id="c-heading" label="Heading text">
                  <Textarea id="c-heading" rows={3} value={element.content.text} maxLength={200} onChange={(event) => setContent({ text: event.target.value })} />
                </Field>
                <Field id="c-level" label="Heading level">
                  <select
                    id="c-level"
                    value={element.content.level}
                    onChange={(event) => setContent({ level: event.target.value })}
                    className="h-10 w-full min-w-0 rounded-lg border border-hairline bg-surface px-3 text-sm"
                  >
                    <option value="h1">H1 — Main heading</option>
                    <option value="h2">H2 — Section heading</option>
                  </select>
                </Field>
              </>
            )}

            {element.type === "text" && (
              <>
                <Field id="c-format" label="Text style">
                  <select id="c-format" value={element.content.format} onChange={(event) => setContent({ format: event.target.value })} className="h-10 w-full min-w-0 rounded-lg border border-hairline bg-surface px-3 text-sm">
                    <option value="paragraph">Paragraph</option>
                    <option value="heading">Heading</option>
                  </select>
                </Field>
                {element.content.format === "heading" && (
                  <Field id="c-text-level" label="Heading level">
                    <select id="c-text-level" value={element.content.level} onChange={(event) => setContent({ level: event.target.value })} className="h-10 w-full min-w-0 rounded-lg border border-hairline bg-surface px-3 text-sm">
                      <option value="h1">H1</option>
                      <option value="h2">H2</option>
                    </select>
                  </Field>
                )}
                <Field id="c-text" label={element.content.format === "heading" ? "Heading text" : "Paragraph text"} hint="Blank lines create paragraphs. Double-click on canvas to edit.">
                  <Textarea id="c-text" rows={7} value={element.content.text} maxLength={3000} onChange={(event) => setContent({ text: event.target.value })} />
                </Field>
              </>
            )}

            {element.type === "box" && (
              <>
                <Field id="c-box-text" label="Inner text / content">
                  <Textarea id="c-box-text" rows={5} value={element.content.text} maxLength={3000} placeholder="Optional text inside this box" onChange={(event) => setContent({ text: event.target.value })} />
                </Field>
                <CanvasBackdropFields
                  idPrefix="c-box"
                  value={element.content}
                  onChange={(patch) => setContent(patch)}
                  renderImageUpload={renderImageUpload}
                />
              </>
            )}

            {element.type === "hero-banner" && (
              <>
                <Field id="c-hero-heading" label="Hero heading">
                  <Textarea id="c-hero-heading" rows={2} value={element.content.heading} maxLength={200} onChange={(event) => setContent({ heading: event.target.value })} />
                </Field>
                <Field id="c-hero-subtext" label="Supporting text">
                  <Textarea id="c-hero-subtext" rows={4} value={element.content.subtext} maxLength={600} onChange={(event) => setContent({ subtext: event.target.value })} />
                </Field>
                <Field id="c-hero-cta-label" label="Button label">
                  <Input id="c-hero-cta-label" value={element.content.ctaLabel} maxLength={80} onChange={(event) => setContent({ ctaLabel: event.target.value })} />
                </Field>
                <LinkInput id="c-hero-cta-href" label="Button link" value={element.content.ctaHref} onChange={(ctaHref) => setContent({ ctaHref })} />
                <CanvasBackdropFields
                  idPrefix="c-hero"
                  value={element.content}
                  onChange={(patch) => setContent(patch)}
                  renderImageUpload={renderImageUpload}
                />
              </>
            )}

            {element.type === "video-banner" && (
              <>
                <Field
                  id="c-video-url"
                  label="Video URL (HTTPS)"
                  error={httpsMediaUrlSchema.safeParse(element.content.videoUrl).success ? null : "Video URL must begin with https://"}
                  hint="Paste an HTTPS video URL or upload to Cloudinary."
                >
                  <Input id="c-video-url" value={element.content.videoUrl} placeholder="https://…" aria-invalid={!httpsMediaUrlSchema.safeParse(element.content.videoUrl).success} onChange={(event) => setContent({ videoUrl: event.target.value })} />
                </Field>
                <CloudinaryUploadButton mediaType="video" label="Upload signed video" onUploaded={(videoUrl) => setContent({ videoUrl })} />
                <CloudinaryInput id="c-video-poster" label="Poster image" value={element.content.posterUrl} onChange={(posterUrl) => setContent({ posterUrl })} renderImageUpload={renderImageUpload} />
                <ColorInput id="c-video-overlay" label="Overlay tint" value={element.content.overlayTint} onChange={(overlayTint) => setContent({ overlayTint })} />
                <Field id="c-video-heading" label="Video heading">
                  <Input id="c-video-heading" value={element.content.heading} maxLength={200} onChange={(event) => setContent({ heading: event.target.value })} />
                </Field>
                <Field id="c-video-subtext" label="Supporting text">
                  <Textarea id="c-video-subtext" rows={3} value={element.content.subtext} maxLength={600} onChange={(event) => setContent({ subtext: event.target.value })} />
                </Field>
                <Field id="c-video-cta-label" label="Button label">
                  <Input id="c-video-cta-label" value={element.content.ctaLabel} maxLength={80} onChange={(event) => setContent({ ctaLabel: event.target.value })} />
                </Field>
                <LinkInput id="c-video-cta-href" label="Button link" value={element.content.ctaHref} onChange={(ctaHref) => setContent({ ctaHref })} />
                <div className="space-y-2 rounded-lg border border-hairline p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-ink-muted">Show video controls</span>
                    <Switch checked={element.content.showControls} onCheckedChange={(showControls) => setContent({ showControls })} aria-label="Show video controls" />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-ink-muted">Mute video</span>
                    <Switch checked={element.content.muted} onCheckedChange={(muted) => setContent({ muted })} aria-label="Mute video" />
                  </div>
                </div>
              </>
            )}

            {element.type === "doctor-card" && (
              <>
                <Field id="c-name" label="Full Name (নাম)">
                  <Input id="c-name" value={element.content.name} maxLength={120} onChange={(event) => setContent({ name: event.target.value })} />
                </Field>
                <Field id="c-degrees" label="Degrees (ডিগ্রি / MBBS, FCPS)">
                  <Input
                    id="c-degrees"
                    value={element.content.degrees || element.content.credentials}
                    maxLength={180}
                    onChange={(event) => setContent({ degrees: event.target.value, credentials: event.target.value })}
                  />
                </Field>
                <Field id="c-specialty" label="Specialty badge (বিশেষজ্ঞতা)">
                  <Input id="c-specialty" value={element.content.specialty} maxLength={140} onChange={(event) => setContent({ specialty: event.target.value })} />
                </Field>
                <Field id="c-bmdc" label="BMDC Registration No.">
                  <Input
                    id="c-bmdc"
                    value={element.content.bmdcRegNo || element.content.bmdcNumber}
                    maxLength={60}
                    className="tabular"
                    onChange={(event) => setContent({ bmdcRegNo: event.target.value, bmdcNumber: event.target.value })}
                  />
                </Field>
                <Field id="c-tagline" label="Tagline (সংক্ষিপ্ত পরিচিতি)">
                  <Input id="c-tagline" value={element.content.tagline} maxLength={240} onChange={(event) => setContent({ tagline: event.target.value })} />
                </Field>
                <Field id="c-bio" label="Short Bio (সংক্ষিপ্ত জীবনী)">
                  <Textarea id="c-bio" rows={4} value={element.content.bio} maxLength={600} onChange={(event) => setContent({ bio: event.target.value })} />
                </Field>
                <Field id="c-experience" label="Years of Experience (অভিজ্ঞতা)">
                  <Input id="c-experience" value={element.content.experience} maxLength={40} className="tabular" placeholder="e.g. 12" onChange={(event) => setContent({ experience: event.target.value })} />
                </Field>
                <Field id="c-langs" label="Languages (ভাষা)" hint="Separate languages with commas, e.g. বাংলা, English">
                  <Input
                    id="c-langs"
                    value={element.content.languages.join(", ")}
                    onChange={(event) => setContent({ languages: event.target.value.split(",").map((part) => part.trim()).filter(Boolean).slice(0, 8) })}
                  />
                </Field>
                <div className="space-y-2 rounded-lg border border-hairline p-3">
                  <p className="text-xs font-semibold text-ink">Optional details</p>
                  {([
                    ["showBmdc", "Show BMDC registration"],
                    ["showExperience", "Show experience"],
                    ["showLanguages", "Show languages"],
                  ] as const).map(([key, label]) => (
                    <div key={key} className="flex items-center justify-between gap-3 py-1">
                      <span className="text-xs text-ink-muted">{label}</span>
                      <Switch checked={element.content[key]} onCheckedChange={(checked) => setContent({ [key]: checked })} aria-label={label} />
                    </div>
                  ))}
                </div>
                <CloudinaryInput
                  id="c-photo"
                  label="Profile Photo (প্রোফাইল ছবি)"
                  value={element.content.photoUrl}
                  onChange={(photoUrl) => setContent({ photoUrl })}
                  renderImageUpload={renderImageUpload}
                />
              </>
            )}

            {element.type === "image" && (
              <>
                <CloudinaryInput id="c-src" label="Image URL" value={element.content.src} onChange={(src) => setContent({ src })} renderImageUpload={renderImageUpload} />
                <Field id="c-image-fit" label="Image fit">
                  <select id="c-image-fit" value={element.content.fit} onChange={(event) => setContent({ fit: event.target.value })} className="h-10 w-full min-w-0 rounded-lg border border-hairline bg-surface px-3 text-sm">
                    <option value="cover">Cover — fill frame</option>
                    <option value="contain">Contain — show full image</option>
                  </select>
                </Field>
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
                <div className="space-y-2 rounded-lg border border-hairline bg-canvas p-3">
                  <p className="text-xs font-semibold text-ink">Quick contact links</p>
                  <div className="grid grid-cols-1 gap-2">
                    <Button type="button" variant="outline" size="sm" disabled={!phoneLink} onClick={() => phoneLink && setContent({ href: phoneLink })}>Use phone link (tel:)</Button>
                    <Button type="button" variant="outline" size="sm" disabled={!whatsappLink} onClick={() => whatsappLink && setContent({ href: whatsappLink })}>Use WhatsApp link</Button>
                    <Button type="button" variant="outline" size="sm" disabled={!contactMapLink} onClick={() => contactMapLink && setContent({ href: contactMapLink })}>Use Maps link</Button>
                  </div>
                  {!phoneLink && <p className="text-[11px] leading-4 text-ink-subtle">Add a phone number or chamber address to prepare quick links.</p>}
                </div>
                <Field id="c-variant" label="Button style">
                  <select
                    id="c-variant"
                    value={element.content.variant}
                    onChange={(event) => setContent({ variant: event.target.value })}
                    className="h-10 w-full min-w-0 rounded-lg border border-hairline bg-surface px-3 text-sm"
                  >
                    <option value="solid">Solid teal</option>
                    <option value="outline">Teal outline</option>
                  </select>
                </Field>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-hairline p-3">
                  <span className="text-sm text-ink-muted">Show calendar icon</span>
                  <Switch checked={element.content.showIcon} onCheckedChange={(showIcon) => setContent({ showIcon })} aria-label="Show calendar icon" />
                </div>
              </>
            )}

            {element.type === "chamber-box" && (() => {
              const chambers = element.content.chambers.length
                ? element.content.chambers
                : [{
                    ...EMPTY_CHAMBER,
                    address: element.content.address,
                    days: element.content.days,
                    hours: element.content.hours,
                    fee: element.content.fee,
                    phone: element.content.phone,
                    note: element.content.note,
                    mapUrl: element.content.mapUrl,
                  }];
              return (
                <>
                  <Field id="c-ch-heading" label="Section heading">
                    <Input id="c-ch-heading" value={element.content.heading} maxLength={120} onChange={(event) => setContent({ heading: event.target.value })} />
                  </Field>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">Chambers (চেম্বার)</h3>
                    <Button type="button" variant="outline" size="sm" disabled={chambers.length >= 6} onClick={() => setChambers([...chambers, { ...EMPTY_CHAMBER }])}>
                      <Plus className="h-4 w-4" aria-hidden /> Add chamber
                    </Button>
                  </div>
                  {chambers.map((chamber, index) => {
                    const updateRow = (patch: Partial<typeof EMPTY_CHAMBER>) => {
                      setChambers(chambers.map((item, rowIndex) => rowIndex === index ? { ...item, ...patch } : item));
                    };
                    return (
                      <div key={`chamber-${index}`} className="space-y-3 rounded-xl border border-hairline bg-canvas/50 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-ink-muted">Chamber {index + 1}</span>
                          <div className="flex items-center gap-1">
                            <Button type="button" variant="ghost" size="icon" className="h-9 w-9" aria-label={`Move chamber ${index + 1} up`} disabled={index === 0} onClick={() => setChambers(chambers.map((item, i) => i === index - 1 ? chambers[index] : i === index ? chambers[index - 1] : item))}>
                              <ArrowUp className="h-4 w-4" aria-hidden />
                            </Button>
                            <Button type="button" variant="ghost" size="icon" className="h-9 w-9" aria-label={`Move chamber ${index + 1} down`} disabled={index === chambers.length - 1} onClick={() => setChambers(chambers.map((item, i) => i === index + 1 ? chambers[index] : i === index ? chambers[index + 1] : item))}>
                              <ArrowDown className="h-4 w-4" aria-hidden />
                            </Button>
                            <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-red-700" aria-label={`Remove chamber ${index + 1}`} onClick={() => setChambers(chambers.filter((_, i) => i !== index))}>
                              <Trash2 className="h-4 w-4" aria-hidden />
                            </Button>
                          </div>
                        </div>
                        <Field id={`c-ch-name-${index}`} label="Clinic / Hospital Name">
                          <Input id={`c-ch-name-${index}`} value={chamber.name} maxLength={120} onChange={(event) => updateRow({ name: event.target.value })} />
                        </Field>
                        <Field id={`c-ch-address-${index}`} label="Address">
                          <Textarea id={`c-ch-address-${index}`} rows={2} value={chamber.address} maxLength={300} onChange={(event) => updateRow({ address: event.target.value })} />
                        </Field>
                        <Field id={`c-ch-days-${index}`} label="Days">
                          <Input id={`c-ch-days-${index}`} value={chamber.days} maxLength={120} onChange={(event) => updateRow({ days: event.target.value })} />
                        </Field>
                        <Field id={`c-ch-hours-${index}`} label="Hours">
                          <Input id={`c-ch-hours-${index}`} value={chamber.hours} maxLength={120} className="tabular" placeholder="05:00 PM – 09:00 PM" onChange={(event) => updateRow({ hours: event.target.value })} />
                        </Field>
                        <Field id={`c-ch-fee-${index}`} label="Consultation Fee">
                          <Input id={`c-ch-fee-${index}`} value={chamber.fee} maxLength={80} className="tabular" placeholder="৳ 1,200" onChange={(event) => updateRow({ fee: event.target.value })} />
                        </Field>
                        <Field id={`c-ch-phone-${index}`} label="Phone / Appointment">
                          <Input id={`c-ch-phone-${index}`} value={chamber.phone} maxLength={50} className="tabular" placeholder="+880…" onChange={(event) => updateRow({ phone: event.target.value })} />
                          {chamber.phone && !telHref(chamber.phone) && <p className="text-[11px] text-ink-subtle">Add at least 6 digits to make this a call link.</p>}
                          {telHref(chamber.phone) && <p className="text-[11px] text-ink-subtle">Phone link is ready: {telHref(chamber.phone)}</p>}
                          {chamber.phone.replace(/\D/g, "").length >= 6 && <p className="text-[11px] text-ink-subtle">WhatsApp link is ready: https://wa.me/{chamber.phone.replace(/\D/g, "")}</p>}
                        </Field>
                        <Field id={`c-ch-note-${index}`} label="Appointment note">
                          <Textarea id={`c-ch-note-${index}`} rows={2} value={chamber.note} maxLength={400} onChange={(event) => updateRow({ note: event.target.value })} />
                        </Field>
                        <LinkInput id={`c-ch-map-${index}`} label="Directions link" value={chamber.mapUrl} onChange={(mapUrl) => updateRow({ mapUrl })} placeholder="https://maps.google.com/…" />
                        {chamber.mapUrl && !safeHref(chamber.mapUrl) && <p role="alert" className="text-[11px] text-amber-ink">Unsafe directions links are never rendered.</p>}
                        {!chamber.mapUrl && chamber.address && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => updateRow({ mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(chamber.address)}` })}
                          >
                            Create safe Maps link from address
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </>
              );
            })()}

            {element.type === "divider" && (
              <p className="text-sm leading-6 text-ink-subtle">A simple horizontal rule. Adjust its width, color and position in Style or Layout.</p>
            )}
          </div>
        )}

        {activeTab === "style" && (
          <div className="space-y-4">
            <ColorInput id="el-fill" label="Fill color" value={element.style.fill} onChange={setFill} />
            <ColorInput id="el-text-color" label="Text color" value={element.style.textColor} onChange={(textColor) => setStyle({ textColor })} />
            <ColorInput id="el-border-color" label="Border color" value={element.style.borderColor} onChange={(borderColor) => setStyle({ borderColor })} />
            <Field id="el-font-family" label="Font family">
              <select id="el-font-family" value={element.style.fontFamily} onChange={(event) => setStyle({ fontFamily: event.target.value as CanvasElement["style"]["fontFamily"] })} className="h-10 w-full min-w-0 rounded-lg border border-hairline bg-surface px-3 text-sm">
                <option value="inherit">Use page font</option>
                <option value="jakarta">Modern sans</option>
                <option value="editorial">Editorial</option>
                <option value="bengali">Bengali friendly</option>
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field id="el-font-size" label="Font size">
                <Input id="el-font-size" type="number" min={10} max={96} value={element.style.fontSize} className="tabular" onChange={(event) => setStyle({ fontSize: Math.max(10, Math.min(96, Number(event.target.value) || 10)) })} />
              </Field>
              <Field id="el-weight" label="Font weight">
                <select id="el-weight" value={element.style.fontWeight} onChange={(event) => setStyle({ fontWeight: event.target.value as CanvasElement["style"]["fontWeight"] })} className="h-10 w-full min-w-0 rounded-lg border border-hairline bg-surface px-2 text-sm">
                  <option value="400">Regular</option>
                  <option value="500">Medium</option>
                  <option value="600">Semibold</option>
                  <option value="700">Bold</option>
                </select>
              </Field>
              <Field id="el-line-height" label="Line height">
                <Input id="el-line-height" type="number" min={1} max={2.5} step={0.1} value={element.style.lineHeight ?? (element.type === "heading" ? 1.15 : element.type === "text" ? 1.65 : 1.5)} className="tabular" onChange={(event) => setStyle({ lineHeight: Math.max(1, Math.min(2.5, Number(event.target.value) || 1)) })} />
              </Field>
              <Field id="el-radius" label="Corner radius">
                <Input id="el-radius" type="number" min={0} max={80} value={element.style.borderRadius} className="tabular" onChange={(event) => setStyle({ borderRadius: Math.max(0, Math.min(80, Number(event.target.value) || 0)) })} />
              </Field>
              <Field id="el-padding" label="Padding">
                <Input id="el-padding" type="number" min={0} max={80} value={element.style.padding} className="tabular" onChange={(event) => setStyle({ padding: Math.max(0, Math.min(80, Number(event.target.value) || 0)) })} />
              </Field>
              <Field id="el-opacity" label="Opacity (%)">
                <Input id="el-opacity" type="number" min={10} max={100} value={Math.round(element.style.opacity * 100)} className="tabular" onChange={(event) => setStyle({ opacity: Math.max(0.1, Math.min(1, (Number(event.target.value) || 10) / 100)) })} />
              </Field>
            </div>
            <div className="space-y-1.5">
              <Label>Text alignment</Label>
              <div className="grid grid-cols-3 gap-1 rounded-lg border border-hairline bg-canvas p-1">
                {(["left", "center", "right"] as const).map((align) => (
                  <button key={align} type="button" aria-pressed={element.style.textAlign === align} onClick={() => setStyle({ textAlign: align })} className={cn("min-h-9 rounded-md text-sm font-medium capitalize", element.style.textAlign === align ? "bg-surface text-accent-dark shadow-xs" : "text-ink-muted hover:text-ink")}>
                    {align}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-hairline p-3">
              <span className="text-sm text-ink-muted">Soft shadow</span>
              <Switch checked={element.style.shadow} onCheckedChange={(shadow) => setStyle({ shadow })} aria-label="Enable soft shadow" />
            </div>
          </div>
        )}

        {activeTab === "layout" && (
          <div className="space-y-4">
            <p className="text-xs leading-5 text-ink-subtle">Position and size are measured in canvas pixels for {viewport}.</p>
            <div className="grid grid-cols-2 gap-3">
              {([
                ["x", "X"],
                ["y", "Y"],
                ["width", "Width"],
                ["height", "Height"],
                ["zIndex", "Layer"],
              ] as const).map(([key, label]) => (
                <Field key={key} id={`el-${key}`} label={label}>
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
                </Field>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" className="min-h-10" onClick={() => sendBackward(element.id)}>
                <ArrowDown className="h-4 w-4" aria-hidden /> Layer down
              </Button>
              <Button type="button" variant="outline" className="min-h-10" onClick={() => bringForward(element.id)}>
                <ArrowUp className="h-4 w-4" aria-hidden /> Layer up
              </Button>
              <Button type="button" variant="outline" className="min-h-10" onClick={() => sendToBack(element.id)}>
                <ArrowDownToLine className="h-4 w-4" aria-hidden /> Send to back
              </Button>
              <Button type="button" variant="outline" className="min-h-10" onClick={() => bringToFront(element.id)}>
                <ArrowUpToLine className="h-4 w-4" aria-hidden /> Bring to front
              </Button>
            </div>
            <div className="space-y-2 rounded-lg border border-hairline p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-ink-muted">Lock element</span>
                <Switch checked={layout.locked} onCheckedChange={(locked) => setLayout({ locked })} aria-label="Lock element" />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-ink-muted">Hide on {viewport}</span>
                <Switch checked={layout.hidden} onCheckedChange={(hidden) => setLayout({ hidden })} aria-label={`Hide on ${viewport}`} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 border-t border-hairline pt-4">
              <Button type="button" variant="outline" className="min-h-10 px-2" onClick={() => duplicateCanvasElement(element.id)}>Duplicate</Button>
              <span className="flex items-center justify-center text-xs text-ink-subtle">Layer {layout.zIndex}</span>
              <Button type="button" variant="outline" className="min-h-10 px-2 text-red-700" onClick={() => deleteCanvasElement(element.id)}>Delete</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
