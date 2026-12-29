import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SignInGate } from "@/components/auth/SignInGate";
import { EditorShell } from "@/components/editor/EditorShell";
import { EditorWorkspace } from "@/components/editor/EditorWorkspace";
import { getServerSession } from "@/lib/auth";
import { TEMPLATE_IDS, type TemplateId } from "@/lib/schema";
import { getOwnedSite, toSiteDTO } from "@/lib/site-service";
import { getTemplateContent } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Portfolio Editor",
  robots: { index: false, follow: false },
};

interface EditorPageProps {
  params: Promise<{ siteId: string }>;
  searchParams: Promise<{ template?: string | string[] }>;
}

function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === "string" && (TEMPLATE_IDS as readonly string[]).includes(value);
}

/**
 * Persisted MongoDB site scoped to ownerId. The `/editor/starter` path remains a
 * local, unauthenticated preset preview for trying the editor before sign-in.
 */
export default async function EditorPage({ params, searchParams }: EditorPageProps) {
  const [{ siteId }, query] = await Promise.all([params, searchParams]);

  if (siteId === "starter") {
    const rawTemplate = Array.isArray(query.template) ? query.template[0] : query.template;
    const templateId: TemplateId = isTemplateId(rawTemplate) ? rawTemplate : "classic-clinic";
    const draft = getTemplateContent(templateId);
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
  return (
    <EditorShell
      siteId={dto.id}
      initial={{
        siteId: dto.id,
        slug: dto.slug,
        previewToken: dto.previewToken,
        draft: dto.draft,
        lastSavedAt: dto.draftUpdatedAt,
      }}
    />
  );
}
