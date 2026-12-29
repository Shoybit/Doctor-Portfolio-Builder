import type { ReactNode } from "react";
import type { SiteContent } from "@/lib/schema";
import type { EditorInitialState } from "@/store/editorStore";

export type ViewportMode = "desktop" | "mobile";

export interface EditorWorkspaceProps {
  initial: EditorInitialState;
  /** Real persistence callback; omitted falls back to the local Step 3 stub. */
  onSaveDraft?: (draft: SiteContent) => Promise<string | void>;
  /** Real publish callback; omitted shows the Step 4 placeholder notice. */
  onPublish?: (draft: SiteContent) => Promise<string | void>;
  /** Optional signed image-upload slot rendered in the hero inspector. */
  renderImageUpload?: (onUploaded: (url: string) => void) => ReactNode;
}
