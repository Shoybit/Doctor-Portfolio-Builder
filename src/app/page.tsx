import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  FileCheck2,
  Layers3,
  LayoutTemplate,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTemplateContent, TEMPLATE_META } from "@/lib/templates";

const sample = getTemplateContent("classic-clinic");

export default function LandingPage() {
  const hero = sample.sections[0];
  const chamber = sample.sections[1];
  if (hero.type !== "hero" || chamber.type !== "chamber") {
    throw new Error("Invalid Classic Clinic template preset");
  }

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
          <nav className="flex shrink-0 items-center gap-2 sm:gap-5" aria-label="Primary">
            <Link
              href="/templates"
              className="hidden text-sm font-medium text-ink-muted transition-colors hover:text-ink sm:inline-flex"
            >
              Templates
            </Link>
            <Link
              href="/dashboard"
              className="hidden text-sm font-medium text-ink-muted transition-colors hover:text-ink md:inline-flex"
            >
              My portfolios
            </Link>
            <Link
              href="/p/dr-farhana-rahman"
              className="hidden text-sm font-medium text-ink-muted transition-colors hover:text-ink lg:inline-flex"
            >
              Sample portfolio
            </Link>
            <Button asChild size="sm">
              <Link href="/dashboard">Get started</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main>
        <section className="border-b border-hairline bg-surface px-5 pt-16 pb-20 sm:px-8 sm:pt-24 sm:pb-28">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="min-w-0">
              <Badge className="mb-6">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                Built for clinical practice
              </Badge>
              <h1 className="text-balance font-editorial text-4xl leading-[1.1] font-medium tracking-tight text-ink sm:text-5xl lg:text-6xl">
                A portfolio as considered as your care.
              </h1>
              <p className="mt-6 max-w-xl text-[16px] leading-8 text-ink-muted sm:text-lg">
                Design freely on a Wix-style canvas — move, resize and layer names,
                chamber hours and consultation fees — or start from calm, modular
                sections. Preview privately and publish to a clean{" "}
                <span className="tabular font-medium text-ink">/p/</span> link,
                no custom domain required.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link href="/dashboard">
                    Start Building
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/templates">Choose a template</Link>
                </Button>
                <Button asChild variant="subtle" size="lg">
                  <Link href="/editor/starter?template=specialist-editorial&mode=canvas">
                    <LayoutTemplate className="h-4 w-4" aria-hidden />
                    Open Free-form Editor
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="lg">
                  <Link href="/p/dr-farhana-rahman">
                    View live sample
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              </div>
              <p className="mt-5 text-[13px] text-ink-subtle">
                BMDC registration · Chamber hours in tabular numerals · বাংলা & English support
              </p>
            </div>

            <div className="mx-auto w-full max-w-lg">
              <div className="overflow-hidden rounded-2xl border border-hairline bg-canvas shadow-[0_28px_70px_-42px_rgba(15,23,42,0.35)]">
                <div className="flex items-center justify-between gap-3 border-b border-hairline bg-surface px-4 py-3">
                  <div className="flex items-center gap-1.5" aria-hidden>
                    <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                    <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                    <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                  </div>
                  <span className="tabular truncate text-[11px] font-medium text-ink-subtle">
                    /p/dr-farhana-rahman
                  </span>
                  <Badge variant="neutral" className="shrink-0">Live sample</Badge>
                </div>
                <div className="bg-surface px-5 py-7 sm:px-7 sm:py-9">
                  <p className="tabular text-[11px] font-semibold tracking-[0.1em] text-accent-dark uppercase">
                    BMDC Reg. {hero.data.bmdcNumber}
                  </p>
                  <h2 className="font-editorial mt-3 text-3xl leading-tight font-medium text-ink">
                    {hero.data.doctorName}
                  </h2>
                  <p className="mt-1.5 text-sm font-medium text-ink-muted">{hero.data.credentials}</p>
                  <p className="mt-4 text-sm leading-7 text-ink-muted">{hero.data.tagline}</p>
                  <div className="mt-6 rounded-xl border border-hairline bg-canvas p-4">
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-accent-dark uppercase">
                      Chamber Hours
                    </p>
                    {chamber.type === "chamber" && (
                      <>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3 text-sm">
                          <span className="tabular text-ink-muted">{chamber.data.chambers[0].days}</span>
                          <span className="tabular font-semibold text-ink">
                            {chamber.data.chambers[0].hours}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-sm">
                          <span className="inline-flex items-center gap-1.5 text-ink-subtle">
                            <Clock3 className="h-4 w-4" aria-hidden />
                            Consultation
                          </span>
                          <span className="tabular font-semibold text-ink">
                            {chamber.data.consultationFee}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 sm:py-24">
          <div className="mx-auto w-full max-w-6xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-accent-dark uppercase">
              The workflow
            </p>
            <h2 className="font-editorial mt-3 text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              Three quiet steps to a public profile.
            </h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                {
                  icon: Layers3,
                  title: "Design & arrange",
                  body: "Start on the free-form canvas to move, resize and layer elements — or compose with modular sections and keyboard-accessible drag handles.",
                },
                {
                  icon: LockKeyhole,
                  title: "Preview in private",
                  body: "Review your draft at a private, unindexed preview link before a single detail goes public.",
                },
                {
                  icon: FileCheck2,
                  title: "Publish with confidence",
                  body: "Validation checks links and content, then promotes your draft to a shareable /p/ address.",
                },
              ].map((step) => (
                <article
                  key={step.title}
                  className="rounded-xl border border-hairline bg-surface p-6 sm:p-7"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent-dark">
                    <step.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-[14px] leading-7 text-ink-muted">{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-hairline bg-surface px-5 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-accent-dark uppercase">
                Three starting points
              </p>
              <h2 className="font-editorial mt-3 text-3xl font-medium tracking-tight text-ink">
                Choose a clinical tone that fits your practice.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline">
                <Link href="/templates">
                  Explore templates
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/dashboard">Go to dashboard</Link>
              </Button>
            </div>
          </div>
          <div className="mx-auto mt-8 grid w-full max-w-6xl gap-4 md:grid-cols-3">
            {TEMPLATE_META.map((template) => (
              <div
                key={template.id}
                className="flex flex-col rounded-xl border border-hairline bg-canvas p-5"
              >
                <div
                  className="h-1.5 w-12 rounded-full"
                  style={{ backgroundColor: template.accent }}
                  aria-hidden
                />
                <h3 className="mt-4 text-base font-semibold text-ink">{template.name}</h3>
                <p className="mt-1 text-[13px] text-accent-dark">{template.specialty}</p>
                <p className="mt-3 text-[13px] leading-6 text-ink-muted">{template.description}</p>
                <Button asChild variant="outline" size="sm" className="mt-5 self-start">
                  <Link href={`/editor/starter?template=${template.id}&mode=canvas` as const}>
                    Edit Template in Canvas
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline bg-canvas px-5 py-8 sm:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 text-[13px] text-ink-subtle">
          <p>Doctor Portfolio Builder — clinical editorial profiles.</p>
          <p>
            Not a substitute for emergency care ·{" "}
            <Link href="/p/dr-farhana-rahman" className="text-accent-dark hover:underline">
              Live sample
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
