"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  CANVAS_DESKTOP_WIDTH,
  CANVAS_MOBILE_WIDTH,
  type CanvasElement,
  type CanvasViewport,
  type ElementLayout,
  type PageStyle,
} from "@/lib/schema";
import { safeMediaHref } from "@/lib/safety";
import { CanvasElementView } from "./CanvasElementView";

export function getPageBackgroundStyle(style: PageStyle): CSSProperties {
  if (style.backgroundType === "image") {
    const url = safeMediaHref(style.backgroundImageUrl);
    if (url?.startsWith("https://res.cloudinary.com/")) {
      return {
        backgroundColor: style.backgroundColor,
        backgroundImage: `linear-gradient(rgba(250,250,249,0.82), rgba(250,250,249,0.88)), url("${url}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      };
    }
  }
  if (style.backgroundType === "gradient") {
    return {
      backgroundImage: `linear-gradient(${style.gradientAngle}deg, ${style.gradientFrom}, ${style.gradientTo})`,
    };
  }
  if (style.backgroundType === "video") {
    return { backgroundColor: style.backgroundColor };
  }
  return { backgroundColor: style.backgroundColor };
}

export function canvasStageHeight(elements: CanvasElement[], pageStyle: PageStyle, viewport: CanvasViewport): number {
  const maxBottom = elements.reduce(
    (max, element) => {
      const layout = element.layout[viewport];
      return layout.hidden ? max : Math.max(max, layout.y + layout.height);
    },
    0,
  );
  const configuredHeight = viewport === "desktop" ? pageStyle.desktopHeight : pageStyle.mobileHeight;
  const minHeight = viewport === "mobile" ? 900 : 600;
  return Math.max(minHeight, configuredHeight, maxBottom + 48);
}

export interface CanvasStageProps {
  elements: CanvasElement[];
  pageStyle: PageStyle;
  /** Editor forces its selected viewport; public/preview follows the device width. */
  forcedViewport?: CanvasViewport;
  /** Optional measured width override (used by the editor frame). */
  measuredWidth?: number;
  renderItem?: (
    element: CanvasElement,
    content: ReactNode,
    viewport: CanvasViewport,
    scale: number,
  ) => ReactNode;
  /** Transient live drag/resize layout used only by the editor. */
  layoutOverrides?: Record<string, ElementLayout>;
  onBackgroundClick?: () => void;
  className?: string;
}

/**
 * Responsive scaling stage: a 1200px desktop design or 375px mobile design is
 * uniformly scaled to the available width, guaranteeing zero horizontal overflow.
 */
export function CanvasStage({
  elements,
  pageStyle,
  forcedViewport,
  measuredWidth,
  renderItem,
  layoutOverrides,
  onBackgroundClick,
  className,
}: CanvasStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(measuredWidth ?? CANVAS_DESKTOP_WIDTH);
  const [autoViewport, setAutoViewport] = useState<CanvasViewport>("desktop");

  useEffect(() => {
    if (forcedViewport) return;
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setAutoViewport(mq.matches ? "mobile" : "desktop");
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [forcedViewport]);

  useEffect(() => {
    if (measuredWidth || !ref.current) return;
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width;
      if (next && next > 0) setWidth(next);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [measuredWidth]);

  const viewport = forcedViewport ?? autoViewport;
  const designWidth = viewport === "mobile" ? CANVAS_MOBILE_WIDTH : CANVAS_DESKTOP_WIDTH;
  const availableWidth = measuredWidth ?? width;
  const scale = Math.min(1, availableWidth / designWidth);
  const stageHeight = canvasStageHeight(elements, pageStyle, viewport);
  const offsetX = Math.max(0, (availableWidth - designWidth * scale) / 2);
  const background = getPageBackgroundStyle(pageStyle);
  const backgroundVideo = safeMediaHref(pageStyle.backgroundVideoUrl);
  const backgroundPoster = safeMediaHref(pageStyle.backgroundVideoPoster);

  return (
    <div
      ref={ref}
      className={className}
      style={{ ...background, width: "100%", height: `${stageHeight * scale}px`, position: "relative", overflow: "hidden" }}
      onClick={onBackgroundClick}
      data-canvas-viewport={viewport}
    >
      {pageStyle.backgroundType === "video" && backgroundVideo && (
        <>
          <video
            src={backgroundVideo}
            poster={backgroundPoster?.startsWith("https://res.cloudinary.com/") ? backgroundPoster : undefined}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden
            tabIndex={-1}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: pageStyle.backgroundOverlayTint }}
          />
        </>
      )}
      {pageStyle.backgroundType === "video" && !backgroundVideo && backgroundPoster?.startsWith("https://res.cloudinary.com/") && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={backgroundPoster} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
      )}
      <div
        className="relative"
        style={{
          width: `${designWidth}px`,
          height: `${stageHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          left: `${offsetX}px`,
          zIndex: 1,
          fontFamily:
            pageStyle.fontFamily === "editorial"
              ? "var(--font-editorial), Georgia, serif"
              : pageStyle.fontFamily === "bengali"
                ? "var(--font-bengali), sans-serif"
                : "var(--font-sans), sans-serif",
        }}
      >
        {elements.map((element) => {
          const l = layoutOverrides?.[element.id] ?? element.layout[viewport];
          if (l.hidden) return null;
          const content = (
            <CanvasElementView
              element={element}
              accentColor={pageStyle.accentColor}
              fontFamily={pageStyle.fontFamily}
            />
          );
          return (
            <div
              key={element.id}
              style={{
                position: "absolute",
                left: `${l.x}px`,
                top: `${l.y}px`,
                width: `${l.width}px`,
                height: `${l.height}px`,
                zIndex: l.zIndex,
              }}
            >
              {renderItem ? renderItem(element, content, viewport, scale) : content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
