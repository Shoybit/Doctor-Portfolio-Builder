"use client";

import type { ReactNode } from "react";
import { LayoutTemplate, Maximize2, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  cloudinaryImageUrlSchema,
  colorSchema,
  httpsMediaUrlSchema,
  type CanvasViewport,
  type PageFontFamily,
} from "@/lib/schema";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/editorStore";
import { CloudinaryUploadButton } from "./CloudinaryUploadButton";

interface PageStylePanelProps {
  onNotice: (message: string) => void;
  viewport: CanvasViewport;
  renderImageUpload?: (onUploaded: (url: string) => void) => ReactNode;
  className?: string;
}

function ColorField({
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
      : "#0d9488";
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={swatch}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`${label} picker`}
          className="h-9 w-10 shrink-0 cursor-pointer rounded border border-hairline bg-surface p-1"
        />
        <Input
          id={id}
          value={value}
          maxLength={40}
          aria-invalid={!valid}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      {!valid && (
        <p role="alert" className="text-[11px] text-amber-ink">
          Use hex, rgb/rgba or transparent.
        </p>
      )}
    </div>
  );
}

export function PageStylePanel({
  onNotice,
  viewport,
  renderImageUpload,
  className,
}: PageStylePanelProps) {
  const pageStyle = useEditorStore((s) => s.draft.pageStyle);
  const updatePageStyle = useEditorStore((s) => s.updatePageStyle);
  const fitCanvasHeight = useEditorStore((s) => s.fitCanvasHeight);
  const resetMobileLayout = useEditorStore((s) => s.resetMobileLayout);

  const imageValid = cloudinaryImageUrlSchema.safeParse(pageStyle.backgroundImageUrl).success;
  const videoValid = httpsMediaUrlSchema.safeParse(pageStyle.backgroundVideoUrl).success;

  return (
    <div className={cn("overflow-y-auto", className)}>
      <div className="px-4 pt-5 pb-3">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-accent-dark uppercase">
          Page Design
        </p>
        <h2 className="mt-1.5 flex items-center gap-2 text-base font-semibold tracking-tight text-ink">
          <LayoutTemplate className="h-4 w-4 text-accent-dark" aria-hidden />
          Background & type
        </h2>
      </div>

      <Separator />

      <div className="space-y-4 px-4 py-4">
        <div className="space-y-1.5">
          <Label htmlFor="bg-type">Background style</Label>
          <select
            id="bg-type"
            value={pageStyle.backgroundType}
            onChange={(event) =>
              updatePageStyle({
                backgroundType: event.target.value as "solid" | "gradient" | "image" | "video",
              })
            }
            className="flex h-9 w-full rounded-lg border border-hairline bg-surface px-3 text-[13px] font-medium text-ink"
          >
            <option value="solid">Solid clinical stone</option>
            <option value="gradient">Soft gradient</option>
            <option value="image">Cloudinary background image</option>
            <option value="video">Video background</option>
          </select>
        </div>

        <ColorField
          id="bg-color"
          label="Canvas base color"
          value={pageStyle.backgroundColor}
          onChange={(backgroundColor) => updatePageStyle({ backgroundColor })}
        />

        {pageStyle.backgroundType === "gradient" && (
          <div className="space-y-4 rounded-lg border border-hairline bg-canvas p-3">
            <ColorField
              id="grad-from"
              label="Gradient from"
              value={pageStyle.gradientFrom}
              onChange={(gradientFrom) => updatePageStyle({ gradientFrom })}
            />
            <ColorField
              id="grad-to"
              label="Gradient to"
              value={pageStyle.gradientTo}
              onChange={(gradientTo) => updatePageStyle({ gradientTo })}
            />
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="grad-angle">Angle</Label>
                <span className="tabular text-[12px] font-semibold text-ink">
                  {pageStyle.gradientAngle}°
                </span>
              </div>
              <input
                id="grad-angle"
                type="range"
                min={0}
                max={360}
                value={pageStyle.gradientAngle}
                onChange={(event) => updatePageStyle({ gradientAngle: Number(event.target.value) })}
                className="w-full accent-[var(--accent-dark)]"
              />
            </div>
          </div>
        )}

        {pageStyle.backgroundType === "image" && (
          <div className="space-y-2 rounded-lg border border-hairline bg-canvas p-3">
            <div className="space-y-1.5">
              <Label htmlFor="bg-image">Background image (Cloudinary https)</Label>
              <Input
                id="bg-image"
                value={pageStyle.backgroundImageUrl}
                placeholder="https://res.cloudinary.com/…"
                aria-invalid={!imageValid}
                onChange={(event) => updatePageStyle({ backgroundImageUrl: event.target.value })}
              />
              {!imageValid && (
                <p role="alert" className="text-[11px] text-amber-ink">
                  Must be a https://res.cloudinary.com/ image URL.
                </p>
              )}
            </div>
            {renderImageUpload?.((url) => {
              updatePageStyle({ backgroundImageUrl: url, backgroundType: "image" });
              onNotice("Background image applied");
            })}
          </div>
        )}

        {pageStyle.backgroundType === "video" && (
          <div className="space-y-3 rounded-lg border border-hairline bg-canvas p-3">
            <div className="space-y-1.5">
              <Label htmlFor="bg-video">Background video URL (HTTPS)</Label>
              <Input
                id="bg-video"
                value={pageStyle.backgroundVideoUrl}
                placeholder="https://…"
                aria-invalid={!videoValid}
                onChange={(event) => updatePageStyle({ backgroundVideoUrl: event.target.value })}
              />
              {!videoValid && <p role="alert" className="text-[11px] text-amber-ink">Video URL must begin with https://.</p>}
            </div>
            <CloudinaryUploadButton
              mediaType="video"
              label="Upload signed video"
              onUploaded={(backgroundVideoUrl) => {
                updatePageStyle({ backgroundVideoUrl, backgroundType: "video" });
                onNotice("Video background applied");
              }}
            />
            <div className="space-y-1.5">
              <Label htmlFor="bg-video-poster">Poster image URL</Label>
              <Input
                id="bg-video-poster"
                value={pageStyle.backgroundVideoPoster}
                placeholder="https://res.cloudinary.com/…"
                aria-invalid={!cloudinaryImageUrlSchema.safeParse(pageStyle.backgroundVideoPoster).success}
                onChange={(event) => updatePageStyle({ backgroundVideoPoster: event.target.value })}
              />
              <CloudinaryUploadButton
                mediaType="image"
                label="Upload poster image"
                onUploaded={(backgroundVideoPoster) => updatePageStyle({ backgroundVideoPoster })}
              />
            </div>
            <ColorField
              id="bg-video-overlay"
              label="Video overlay tint"
              value={pageStyle.backgroundOverlayTint}
              onChange={(backgroundOverlayTint) => updatePageStyle({ backgroundOverlayTint })}
            />
          </div>
        )}

        <Separator />

        <div className="space-y-1.5">
          <Label htmlFor="page-font">Typography</Label>
          <select
            id="page-font"
            value={pageStyle.fontFamily}
            onChange={(event) =>
              updatePageStyle({ fontFamily: event.target.value as PageFontFamily })
            }
            className="flex h-9 w-full rounded-lg border border-hairline bg-surface px-3 text-[13px] font-medium text-ink"
          >
            <option value="jakarta">Plus Jakarta Sans (clinical)</option>
            <option value="editorial">Newsreader (editorial)</option>
            <option value="bengali">Hind Siliguri (বাংলা)</option>
          </select>
        </div>

        <ColorField
          id="accent-color"
          label="Accent color"
          value={pageStyle.accentColor}
          onChange={(accentColor) => updatePageStyle({ accentColor })}
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="canvas-height">
              {viewport === "mobile" ? "Mobile canvas height (375px)" : "Desktop canvas height"}
            </Label>
            <span className="tabular text-[12px] font-semibold text-ink">
              {viewport === "mobile" ? pageStyle.mobileHeight : pageStyle.desktopHeight}px
            </span>
          </div>
          <input
            id="canvas-height"
            type="range"
            min={viewport === "mobile" ? 900 : 600}
            max={6200}
            step={50}
            value={viewport === "mobile" ? pageStyle.mobileHeight : pageStyle.desktopHeight}
            onChange={(event) => updatePageStyle({
              [viewport === "mobile" ? "mobileHeight" : "desktopHeight"]: Number(event.target.value),
            })}
            className="w-full accent-[var(--accent-dark)]"
          />
          <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => {
            fitCanvasHeight(viewport);
            onNotice(`${viewport === "mobile" ? "Mobile" : "Desktop"} canvas height fit to content`);
          }}>
            <Maximize2 className="h-4 w-4" aria-hidden /> Fit height to content
          </Button>
        </div>

        <Separator />

        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
            <Smartphone className="h-4 w-4 text-accent-dark" aria-hidden />
            Mobile layout
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => {
              resetMobileLayout();
              onNotice("Mobile positions and height reset to a clean vertical flow");
            }}
          >
            Reset mobile positions & height
          </Button>
          <p className="text-[11px] leading-4 text-ink-subtle">
            Repositions elements into a vertical flow and fits the mobile canvas height.
          </p>
        </div>

      </div>
    </div>
  );
}
