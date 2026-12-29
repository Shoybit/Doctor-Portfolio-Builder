import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SignInGate } from "@/components/auth/SignInGate";
import { EditorShell } from "@/components/editor/EditorShell";
import { EditorWorkspace } from "@/components/editor/EditorWorkspace";
import { getServerSession } from "@/lib/auth";
import { createCanvasFromContent } from "@/lib/canvas-factory";
import { TEMPLATE_IDS, type SiteContent, type TemplateId } from "@/lib/schema";
import { getOwnedSite, toSiteDTO } from "@/lib/site-service";
import { getTemplateContent } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Portfolio Editor",
  robots: { index: false, follow: false },
};

interface EditorPageProps {
  params: Promise<{ siteId: string }>;
  searchParams: Promise<{
    template?: string | string[];
    mode?: string | string[];
  }>;
}

function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === "string" && (TEMPLATE_IDS as readonly string[]).includes(value);
}

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Applies ?mode=canvas by seeding elements from sections on first canvas entry. */
function applyModeOverride(draft: SiteContent, mode: string | string[] | undefined): SiteContent {
  const requested = firstParam(mode);
  if (requested === "canvas" && draft.mode !== "canvas") {
    const canvas = createCanvasFromContent(draft);
    return {
      ...draft,
      mode: "canvas",
      pageStyle: draft.elements.length > 0 ? draft.pageStyle : canvas.pageStyle,
      elements: draft.elements.length > 0 ? draft.elements : canvas.elements,
    };
  }
  if (requested === "sections" && draft.mode !== "sections") {
    return { ...draft, mode: "sections" };
  }
  return draft;
}

/**
 * Persisted MongoDB site scoped to ownerId. The `/editor/starter` path remains a
 * local, unauthenticated preset preview for trying the editor before sign-in.
 */
export default async function EditorPage({ params, searchParams }: EditorPageProps) {
  const [{ siteId }, query] = await Promise.all([params, searchParams]);

  if (siteId === "starter") {
    const templateId: TemplateId = isTemplateId(firstParam(query.template))
      ? (firstParam(query.template) as TemplateId)
      : "classic-clinic";
    const draft = applyModeOverride(getTemplateContent(templateId), query.mode);
    return (
      <EditorWorkspace
        initial={{
          siteId,
          slug: draft.slug,
          previewToken: `starter-${templateId}`,
          draft,
          lastSavedAt: null,
        }}
      />
    );
  }

  const session = await getServerSession();
  if (!session) {
    return (
      <SignInGate
        title="Sign in to open your editor"
        callbackURL={`/editor/${siteId}`}
      />
    );
  }

  const site = await getOwnedSite(siteId, session.user.id);
  if (!site) notFound();

  const dto = toSiteDTO(site);
  const draft = applyModeOverride(dto.draft, query.mode);
  return (
    <EditorShell
      siteId={dto.id}
      initial={{
        siteId: dto.id,
        slug: dto.slug,
        previewToken: dto.previewToken,
        draft,
        lastSavedAt: dto.draftUpdatedAt,
      }}
    />
  );
}
