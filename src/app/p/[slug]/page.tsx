import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RenderSections } from "@/components/sections";
import { getPublishedSiteContent } from "@/lib/site-service";

export const revalidate = 3600;

interface PublicPortfolioProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PublicPortfolioProps): Promise<Metadata> {
  const { slug } = await params;
  const published = await getPublishedSiteContent(slug);
  if (!published) return { title: "Portfolio not found", robots: { index: false, follow: false } };

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return {
    title: published.seoTitle || published.title,
    description: published.seoDescription || undefined,
    alternates: { canonical: `${baseUrl}/p/${slug}` },
    robots: { index: true, follow: true },
  };
}

/** Public route renders `published` ONLY; drafts are never exposed here. */
export default async function PublicPortfolioPage({ params }: PublicPortfolioProps) {
  const { slug } = await params;
  const published = await getPublishedSiteContent(slug);
  if (!published) notFound();

  return (
    <div className="min-h-screen bg-canvas">
      <RenderSections
        mode={published.mode}
        templateId={published.templateId}
        sections={published.sections}
        pageStyle={published.pageStyle}
        elements={published.elements}
      />
      <footer className="border-t border-hairline bg-canvas px-5 py-6 text-center text-[12px] text-ink-subtle">
        Composed with{" "}
        <Link href="/" className="font-medium text-accent-dark hover:underline">
          Doctor Portfolio Builder
        </Link>
      </footer>
    </div>
  );
}
