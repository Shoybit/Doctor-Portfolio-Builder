import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { RenderSections } from "@/components/sections";
import { connectDB } from "@/lib/db";
import { toSiteDTO } from "@/lib/site-service";
import { Site } from "@/models/Site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Private Draft Preview",
  robots: { index: false, follow: false },
};

interface PreviewPageProps {
  params: Promise<{ token: string }>;
}

export default async function PreviewPage({ params }: PreviewPageProps) {
  const { token } = await params;
  if (!/^[a-zA-Z0-9_-]{16,128}$/.test(token)) notFound();

  await connectDB();
  const site = await Site.findOne({ previewToken: token });
  if (!site) notFound();

  const dto = toSiteDTO(site);

  return (
    <div className="min-h-screen bg-canvas">
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-2 border-b border-amber-border bg-amber-note px-4 py-2 text-center text-[12px] font-medium text-amber-ink">
        <LockKeyhole className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span>Private draft preview · noindex, nofollow · not visible to patients</span>
      </div>
      <RenderSections
        mode={dto.draft.mode}
        templateId={dto.draft.templateId}
        sections={dto.draft.sections}
        pageStyle={dto.draft.pageStyle}
        elements={dto.draft.elements}
      />
    </div>
  );
}
