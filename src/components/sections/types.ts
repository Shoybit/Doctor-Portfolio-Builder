import type { ReactNode } from "react";
import type { Section, SectionType, TemplateId } from "@/lib/schema";

export interface SectionViewProps<T extends SectionType> {
  section: Extract<Section, { type: T }>;
  templateId?: TemplateId;
}

export interface RenderSectionsProps {
  sections: Section[];
  templateId: TemplateId;
  /** Optional wrapper used by the editor to attach sortable / selection chrome. */
  renderItem?: (section: Section, content: ReactNode, index: number) => ReactNode;
  className?: string;
}
