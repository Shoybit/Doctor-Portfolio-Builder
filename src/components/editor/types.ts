import type { SiteContent } from "@/lib/schema";
import type { EditorInitialState } from "@/store/editorStore";

export type ViewportMode = "desktop" | "mobile";

export interface EditorWorkspaceProps {
  initial: EditorInitialState;
  /** Step 4 will supply a real persistence callback; Step 3 uses a local stub. */
  onSaveDraft?: (draft: SiteContent) => Promise<string | void>;
  /** Step 4 will supply a real publish callback; Step 3 disables the action. */
  onPublish?: (draft: SiteContent) => Promise<void>;
}
