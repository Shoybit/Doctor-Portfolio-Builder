import type { ReactNode } from "react";
import type { Section, TemplateId } from "@/lib/schema";
import { Hero } from "./Hero";
import { About } from "./About";
import { Chamber } from "./Chamber";
import { Services } from "./Services";
import { Contact } from "./Contact";
import type { RenderSectionsProps } from "./types";

/**
 * Single source of truth for section visuals: used identically by the editor
 * canvas, the private draft preview and the public /p/[slug] portfolio.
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
  sections,
  templateId,
  renderItem,
  className,
}: RenderSectionsProps) {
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
