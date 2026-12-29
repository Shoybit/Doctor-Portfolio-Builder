import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { RenderSections } from "@/components/sections";
import { UseTemplateButton } from "@/components/templates/UseTemplateButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTemplateContent, TEMPLATE_META } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Templates",
  description: "Three clinical editorial starting points for your doctor portfolio.",
};

export default function TemplatesPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
            <ArrowLeft className="h-4 w-4 text-accent-dark" aria-hidden />
            Back to overview
          </Link>
          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard">My portfolios</Link>
            </Button>
            <Badge>3 clinical templates</Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <header className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-accent-dark uppercase">
            Starting points
          </p>
          <h1 className="font-editorial mt-3 text-4xl leading-tight font-medium tracking-tight text-ink sm:text-5xl">
            Clinical layouts, composed with restraint.
          </h1>
          <p className="mt-5 text-[15px] leading-8 text-ink-muted">
            Each preview shows the five modular clinical sections — Hero, About,
            Chamber, Services and Contact. Choose <strong className="font-semibold text-ink">Use &amp; Edit in Canvas</strong>{" "}
            to open the free-form Wix-style editor seeded with that template&apos;s content,
            or switch to Sections mode at any time.
          </p>
        </header>

        <div className="mt-14 space-y-16">
          {TEMPLATE_META.map((template, index) => {
            const content = getTemplateContent(template.id);
            return (
              <section
                key={template.id}
                id={template.id}
                className="overflow-hidden rounded-2xl border border-hairline bg-surface"
              >
                <div className="flex flex-col gap-4 border-b border-hairline bg-canvas px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="tabular text-[11px] font-semibold tracking-[0.16em] text-ink-subtle uppercase">
                        0{index + 1}
                      </span>
                      <h2 className="text-xl font-semibold tracking-tight text-ink">
                        {template.name}
                      </h2>
                      <Badge>{template.specialty}</Badge>
                    </div>
                    <p className="mt-2 max-w-2xl text-[14px] leading-6 text-ink-muted">
                      {template.description}
                    </p>
                  </div>
                  <div
                    className="h-1.5 w-16 shrink-0 rounded-full"
                    style={{ backgroundColor: template.accent }}
                    aria-hidden
                  />
                </div>

                <div className="grid gap-6 border-b border-hairline px-5 py-5 sm:px-7 md:grid-cols-[1fr_auto] md:items-start">
                  <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-ink-muted">
                    {template.highlights.map((item) => (
                      <li key={item} className="inline-flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-accent-dark" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="tabular text-[12px] text-ink-subtle">
                    Order: {template.sectionOrder.join(" · ")}
                  </p>
                </div>

                <div className="max-h-[460px] overflow-y-auto overscroll-contain">
                  <RenderSections sections={content.sections} templateId={template.id} />
                </div>

                <div className="flex flex-col gap-3 border-t border-hairline bg-canvas px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                  <UseTemplateButton
                    templateId={template.id}
                    baseSlug={content.slug}
                    title={content.title}
                  />
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/dashboard">Open dashboard</Link>
                  </Button>
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
