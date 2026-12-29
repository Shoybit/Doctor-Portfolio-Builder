import type { ReactNode } from "react";
import type {
  CanvasElement,
  CanvasViewport,
  EditorMode,
  ElementLayout,
  PageStyle,
  Section,
  SectionType,
  TemplateId,
} from "@/lib/schema";

export interface SectionViewProps<T extends SectionType> {
  section: Extract<Section, { type: T }>;
  templateId?: TemplateId;
}

export interface RenderSectionsProps {
  /** Legacy documents default to "sections" for seamless backward compatibility. */
  mode?: EditorMode;
  templateId: TemplateId;
  sections?: Section[];
  pageStyle?: PageStyle;
  elements?: CanvasElement[];
  /** Editor forces its selected viewport; public/preview follows device width. */
  canvasViewport?: CanvasViewport;
  canvasMeasuredWidth?: number;
  /** Optional wrapper used by the section-list editor to attach sortable chrome. */
  renderItem?: (section: Section, content: ReactNode, index: number) => ReactNode;
  /** Optional wrapper used by the free-form editor to attach drag/resize chrome. */
  renderCanvasItem?: (
    element: CanvasElement,
    content: ReactNode,
    viewport: CanvasViewport,
    scale: number,
  ) => ReactNode;
  canvasLayoutOverrides?: Record<string, ElementLayout>;
  onCanvasBackgroundClick?: () => void;
  className?: string;
}
