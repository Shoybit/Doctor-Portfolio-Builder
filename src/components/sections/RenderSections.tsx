import type { ReactNode } from "react";
import {
  DEFAULT_PAGE_STYLE,
  type Section,
  type TemplateId,
} from "@/lib/schema";
import { Hero } from "./Hero";
import { About } from "./About";
import { Chamber } from "./Chamber";
import { Services } from "./Services";
import { Contact } from "./Contact";
import { CanvasStage } from "./CanvasStage";
import type { RenderSectionsProps } from "./types";

/**
 * Single source of truth for portfolio visuals across editor, preview and /p/[slug].
 * Supports both the legacy `sections` list and the free-form `canvas` mode.
 */
export function renderSectionContent(section: Section, templateId: TemplateId): ReactNode {
  switch (section.type) {
    case "hero":
      return <Hero section={section} templateId={templateId} />;
    case "about":
      return <About section={section} templateId={templateId} />;
    case "chamber":
      return <Chamber section={section} templateId={templateId} />;
    case "services":
      return <Services section={section} templateId={templateId} />;
    case "contact":
      return <Contact section={section} templateId={templateId} />;
  }
}

export function RenderSections({
  mode = "sections",
  sections = [],
  pageStyle = DEFAULT_PAGE_STYLE,
  elements = [],
  templateId,
  canvasViewport,
  canvasMeasuredWidth,
  renderItem,
  renderCanvasItem,
  canvasLayoutOverrides,
  onCanvasBackgroundClick,
  className,
}: RenderSectionsProps) {
  if (mode === "canvas") {
    return (
      <div data-template={templateId} className={className}>
        <CanvasStage
          elements={elements}
          pageStyle={pageStyle}
          forcedViewport={canvasViewport}
          measuredWidth={canvasMeasuredWidth}
          renderItem={renderCanvasItem}
          layoutOverrides={canvasLayoutOverrides}
          onBackgroundClick={onCanvasBackgroundClick}
        />
      </div>
    );
  }

  const visible = sections.filter((section) => section.enabled);

  return (
    <div data-template={templateId} className={className}>
      {visible.map((section, index) => {
        const content = renderSectionContent(section, templateId);
        return renderItem ? (
          <div key={section.id}>{renderItem(section, content, index)}</div>
        ) : (
          <div key={section.id}>{content}</div>
        );
      })}
    </div>
  );
}
