import type { Metadata } from "next";
import { EditorWorkspace } from "@/components/editor/EditorWorkspace";
import { TEMPLATE_IDS, type TemplateId } from "@/lib/schema";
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
 * Step 3 route shell: loads a starter preset from ?template= until the
 * ownership-guarded MongoDB read is wired in Step 4.
 */
export default async function EditorPage({ params, searchParams }: EditorPageProps) {
  const [{ siteId }, query] = await Promise.all([params, searchParams]);
  const rawTemplate = Array.isArray(query.template) ? query.template[0] : query.template;
  const templateId: TemplateId = isTemplateId(rawTemplate) ? rawTemplate : "classic-clinic";

  const safeSiteId = /^[a-zA-Z0-9_-]{1,64}$/.test(siteId) ? siteId : "starter";
  const draft = getTemplateContent(templateId);

  return (
    <EditorWorkspace
      initial={{
        siteId: safeSiteId,
        slug: draft.slug,
        previewToken: `starter-${safeSiteId}`,
        draft,
        lastSavedAt: null,
      }}
    />
  );
}
