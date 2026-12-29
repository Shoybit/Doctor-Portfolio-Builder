import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Eye, Layers3 } from "lucide-react";
import { SignInGate } from "@/components/auth/SignInGate";
import {
  CopyLinkButton,
  CreateSiteForm,
  DeleteSiteButton,
  RotatePreviewTokenButton,
  SignOutButton,
} from "@/components/dashboard/DashboardActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getServerSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Site } from "@/models/Site";
import { toSiteDTO } from "@/lib/site-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Portfolios",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const session = await getServerSession();
  if (!session) {
    return (
      <SignInGate
        title="Your clinical portfolios"
        description="Sign in with Google to compose drafts, preview them privately and publish to a clean /p/ address."
        callbackURL="/dashboard"
      />
    );
  }

  await connectDB();
  const sites = (await Site.find({ ownerId: session.user.id }).sort({ updatedAt: -1 })).map(
    toSiteDTO,
  );

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-dark text-white">
              <span className="text-base font-bold leading-none" aria-hidden>+</span>
            </span>
            <span className="truncate text-[15px] font-semibold tracking-tight text-ink">
              Doctor Portfolio Builder
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden max-w-[180px] truncate text-[12px] text-ink-muted sm:inline">
              {session.user.email}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-accent-dark uppercase">
          Workspace
        </p>
        <h1 className="font-editorial mt-3 text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          Your portfolios.
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-ink-muted">
          Drafts stay private at an unindexed preview link until you publish them to{" "}
          <span className="tabular font-medium text-ink">/p/[slug]</span>.
        </p>

        <div className="mt-10">
          <CreateSiteForm />
        </div>

        <section className="mt-14" aria-label="Saved portfolios">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-ink">
              Saved sites <span className="tabular text-ink-subtle">({sites.length})</span>
            </h2>
            <Badge variant="neutral">Private to {session.user.email}</Badge>
          </div>

          {sites.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-hairline bg-surface px-6 py-12 text-center">
              <Layers3 className="mx-auto h-6 w-6 text-accent-dark" aria-hidden />
              <p className="mt-3 text-sm font-semibold text-ink">No portfolios yet</p>
              <p className="mt-1 text-[13px] text-ink-muted">
                Choose a template above to create your first draft.
              </p>
            </div>
          ) : (
            <ul className="mt-5 space-y-4">
              {sites.map((site) => {
                const previewPath = `/preview/${site.previewToken}` as const;
                const publicPath = `/p/${site.slug}` as const;
                return (
                  <li
                    key={site.id}
                    className="rounded-xl border border-hairline bg-surface p-5 sm:p-6"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-base font-semibold text-ink">
                            {site.draft.title}
                          </h3>
                          <Badge variant={site.publishedAt ? "default" : "amber"}>
                            {site.publishedAt ? "Published" : "Draft only"}
                          </Badge>
                        </div>
                        <p className="tabular mt-1.5 text-[12px] text-ink-subtle">
                          /p/{site.slug} · Updated {formatDate(site.draftUpdatedAt)}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
                          <span className="inline-flex min-w-0 items-center gap-1.5 text-ink-muted">
                            <Eye className="h-3.5 w-3.5 shrink-0 text-accent-dark" aria-hidden />
                            <span className="tabular truncate">{previewPath}</span>
                          </span>
                          <CopyLinkButton path={previewPath} label="preview" />
                          <RotatePreviewTokenButton siteId={site.id} />
                        </div>

                        {site.publishedAt && (
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
                            <a
                              href={publicPath}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="tabular inline-flex items-center gap-1.5 font-medium text-accent-dark hover:underline"
                            >
                              {publicPath}
                              <ExternalLink className="h-3 w-3" aria-hidden />
                            </a>
                            <CopyLinkButton path={publicPath} label="public" />
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Button asChild size="sm">
                          <Link href={`/editor/${site.id}`}>
                            Open editor
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </Link>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <Link href={previewPath} target="_blank" rel="noopener noreferrer">
                            Preview
                          </Link>
                        </Button>
                        <DeleteSiteButton siteId={site.id} title={site.draft.title} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
