import { AlertCircle, Clock3, ExternalLink, MapPin, Phone, Stethoscope } from "lucide-react";
import { DEFAULT_SECTION_STYLE } from "@/lib/schema";
import { safeHref, telHref } from "@/lib/safety";
import { cn } from "@/lib/utils";
import { SectionShell } from "./SectionShell";
import type { SectionViewProps } from "./types";

export function Chamber({ section }: SectionViewProps<"chamber">) {
  const { data } = section;
  const sectionStyle = section.style ?? DEFAULT_SECTION_STYLE;
  const cards = (
    <div className="grid gap-4 md:grid-cols-2">
      {data.chambers.map((chamber, index) => {
        const mapHref = safeHref(chamber.mapUrl);
        const phoneHref = telHref(chamber.phone);
        return (
          <article
            key={index}
            className="flex flex-col justify-between rounded-xl border border-hairline bg-surface p-5 sm:p-6"
          >
            <div>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="tabular text-[11px] font-semibold tracking-[0.14em] text-accent-dark uppercase">
                    Chamber {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink">{chamber.name}</h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-dark">
                  <Stethoscope className="h-4 w-4" aria-hidden />
                </span>
              </div>

              {chamber.address && (
                <p className="prose-clinical flex items-start gap-2 text-[14px] leading-6 text-ink-muted">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-ink-subtle" aria-hidden />
                  <span>{chamber.address}</span>
                </p>
              )}

              <div className="mt-4 grid gap-2 rounded-lg border border-hairline bg-canvas px-3.5 py-3 text-[13px]">
                {chamber.days && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-ink-subtle">Days</span>
                    <span className="text-right font-semibold text-ink">{chamber.days}</span>
                  </div>
                )}
                {chamber.hours && (
                  <div className="flex items-center justify-between gap-3 border-t border-hairline pt-2">
                    <span className="inline-flex items-center gap-1.5 text-ink-subtle">
                      <Clock3 className="h-3.5 w-3.5" aria-hidden />
                      Hours
                    </span>
                    <span className="tabular text-right font-semibold text-ink">{chamber.hours}</span>
                  </div>
                )}
              </div>

              {chamber.notes && (
                <p className="prose-clinical mt-3 text-[13px] leading-6 text-ink-subtle">{chamber.notes}</p>
              )}
            </div>

            {(phoneHref || mapHref) && (
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-hairline pt-4 text-[13px] font-semibold">
                {phoneHref && (
                  <a
                    href={phoneHref}
                    className="inline-flex min-h-9 items-center gap-1.5 text-accent-dark hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden />
                    <span className="tabular">{chamber.phone}</span>
                  </a>
                )}
                {mapHref && (
                  <a
                    href={mapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 text-ink hover:underline"
                  >
                    Directions
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  </a>
                )}
              </div>
            )}
          </article>
        );
      })}
      {data.chambers.length === 0 && (
        <p className="text-sm italic text-ink-subtle">Add a chamber in the editor to display visiting hours.</p>
      )}
    </div>
  );
  const feesAndNote = (
    <>
      {(data.consultationFee || data.followUpFee) && (
        <div className="mt-6 grid gap-px overflow-hidden rounded-xl border border-hairline bg-hairline sm:grid-cols-2">
          {data.consultationFee && (
            <div className="bg-surface px-5 py-5 sm:px-6">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-subtle uppercase">
                New Consultation
              </p>
              <p className="tabular mt-2 text-2xl font-semibold tracking-tight text-ink">
                {data.consultationFee}
              </p>
            </div>
          )}
          {data.followUpFee && (
            <div className="bg-surface px-5 py-5 sm:px-6">
              <p className="text-[11px] font-semibold tracking-[0.14em] text-ink-subtle uppercase">
                Follow-up Visit
              </p>
              <p className="tabular mt-2 text-2xl font-semibold tracking-tight text-ink">
                {data.followUpFee}
              </p>
            </div>
          )}
        </div>
      )}

      {data.appointmentNote && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-border bg-amber-note px-4 py-3.5 text-[13px] leading-6 text-amber-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p className="prose-clinical">{data.appointmentNote}</p>
        </div>
      )}
    </>
  );

  return (
    <SectionShell
      id="chamber"
      eyebrow="Visit & Consultation"
      heading={data.heading}
      intro={data.intro}
      tone="muted"
      sectionStyle={sectionStyle}
    >
      {sectionStyle.layoutVariant === "default" ? (
        <>
          {cards}
          {feesAndNote}
        </>
      ) : (
        <div className={cn(
          "grid gap-6 lg:gap-8",
          sectionStyle.layoutVariant === "stacked"
            ? "grid-cols-1"
            : "grid-cols-1 lg:grid-cols-[1.2fr_0.8fr]",
        )}>
          <div className={cn(sectionStyle.layoutVariant === "reversed" && "lg:order-2")}>{cards}</div>
          <aside className={cn(
            sectionStyle.layoutVariant === "reversed" && "lg:order-1",
            "[&>*:first-child]:mt-0",
          )}>
            {feesAndNote}
          </aside>
        </div>
      )}
    </SectionShell>
  );
}
