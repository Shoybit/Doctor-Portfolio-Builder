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
import { safeHref } from "@/lib/safety";
import { CanvasElementView } from "./CanvasElementView";

export function getPageBackgroundStyle(style: PageStyle): CSSProperties {
  if (style.backgroundType === "image") {
    const url = safeHref(style.backgroundImageUrl);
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
  return { backgroundColor: style.backgroundColor };
}

export function canvasStageHeight(elements: CanvasElement[], pageStyle: PageStyle, viewport: CanvasViewport): number {
  if (viewport === "desktop") return pageStyle.canvasHeight;
  const maxBottom = elements.reduce(
    (max, el) => (el.layout.mobile.hidden ? max : Math.max(max, el.layout.mobile.y + el.layout.mobile.height)),
    0,
  );
  return Math.max(900, maxBottom + 48);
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

  return (
    <div
      ref={ref}
      className={className}
      style={{ ...background, width: "100%", height: `${stageHeight * scale}px`, position: "relative", overflow: "hidden" }}
      onClick={onBackgroundClick}
      data-canvas-viewport={viewport}
    >
      <div
        className="relative"
        style={{
          width: `${designWidth}px`,
          height: `${stageHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          left: `${offsetX}px`,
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
