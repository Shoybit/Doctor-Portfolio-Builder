import { ArrowUpRight, Languages, MapPin, ShieldCheck } from "lucide-react";
import { DEFAULT_SECTION_STYLE } from "@/lib/schema";
import { safeHref } from "@/lib/safety";
import { cn } from "@/lib/utils";
import { SectionShell } from "./SectionShell";
import type { SectionViewProps } from "./types";

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Hero({ section, templateId = "classic-clinic" }: SectionViewProps<"hero">) {
  const { data } = section;
  const sectionStyle = section.style ?? DEFAULT_SECTION_STYLE;
  const editorial = templateId === "specialist-editorial";
  const modern = templateId === "modern-telehealth";
  const ctaHref = safeHref(data.ctaHref) ?? "#chamber";

  return (
    <SectionShell
      id="hero"
      sectionStyle={sectionStyle}
      className={cn(
        "relative overflow-hidden border-b border-t-0",
        modern && "bg-[linear-gradient(180deg,var(--accent-soft)_0%,#ffffff_58%)]",
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-40 blur-3xl"
        style={{ background: "var(--accent-soft)" }}
      />
      <div className={cn(
        "relative mx-auto grid w-full max-w-5xl items-center gap-10 lg:gap-14",
        sectionStyle.layoutVariant === "stacked"
          ? "grid-cols-1"
          : "grid-cols-1 lg:grid-cols-[1.18fr_0.82fr]",
      )}>
        <div className={cn("min-w-0", sectionStyle.layoutVariant === "reversed" && "lg:order-2")}>
          {data.bmdcNumber && (
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-hairline bg-canvas px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em] text-accent-dark uppercase">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="tabular">BMDC Reg. {data.bmdcNumber}</span>
            </div>
          )}

          <h1
            className={cn(
              "text-balance text-4xl leading-[1.08] font-semibold tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]",
              editorial && "font-editorial font-medium",
            )}
          >
            {data.doctorName}
          </h1>

          {data.credentials && (
            <p className="mt-3 text-[15px] font-medium tracking-wide text-ink-muted sm:text-base">
              {data.credentials}
            </p>
          )}

          <p className="mt-5 inline-flex items-center gap-2 rounded-md bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent-dark">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            {data.specialty}
          </p>

          {data.tagline && (
            <p
              className={cn(
                "mt-6 max-w-xl text-lg leading-8 text-ink sm:text-xl",
                editorial ? "font-editorial italic" : "font-medium",
              )}
            >
              {data.tagline}
            </p>
          )}

          {data.bio && (
            <p className="prose-clinical mt-4 max-w-xl text-[15px] leading-7 text-ink-muted">
              {data.bio}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-ink-muted">
            {data.location && (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0 text-accent-dark" aria-hidden />
                <span className="truncate">{data.location}</span>
              </span>
            )}
            {data.languages.length > 0 && (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Languages className="h-4 w-4 shrink-0 text-accent-dark" aria-hidden />
                <span className="truncate">{data.languages.join(" · ")}</span>
              </span>
            )}
          </div>

          {data.ctaLabel && (
            <div className="mt-9">
              <a
                href={ctaHref}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ink focus-visible:outline-offset-2"
              >
                <span>{data.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          )}
        </div>

        <div className={cn(
          "mx-auto w-full max-w-sm",
          sectionStyle.layoutVariant === "reversed" && "lg:order-1",
          sectionStyle.layoutVariant === "stacked" && "lg:max-w-md",
        )}>
          <div className="relative overflow-hidden rounded-2xl border border-hairline bg-canvas p-3 shadow-[0_18px_50px_-32px_rgba(15,23,42,0.28)]">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[linear-gradient(155deg,#f0fdfa_0%,#f5f5f4_100%)]">
              {data.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.photoUrl}
                  alt={`Portrait of ${data.doctorName}`}
                  className="h-full w-full object-cover object-top"
                  referrerPolicy="no-referrer"
                  loading="eager"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-4">
                  <div className="flex h-28 w-28 items-center justify-center rounded-full border border-accent/20 bg-white text-4xl font-semibold text-accent-dark shadow-xs sm:h-32 sm:w-32 sm:text-5xl">
                    {initialsOf(data.doctorName)}
                  </div>
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-ink-subtle uppercase">
                    Clinical Portrait
                  </p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
              <p className="truncate text-xs font-semibold text-ink">{data.doctorName}</p>
              <p className="tabular shrink-0 text-[11px] text-ink-subtle">
                {data.bmdcNumber ? `Reg. ${data.bmdcNumber}` : "Verified Profile"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
