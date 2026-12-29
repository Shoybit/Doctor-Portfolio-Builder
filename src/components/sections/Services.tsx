import { ArrowUpRight, Clock3 } from "lucide-react";
import { DEFAULT_SECTION_STYLE } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { SectionShell } from "./SectionShell";
import type { SectionViewProps } from "./types";

export function Services({ section }: SectionViewProps<"services">) {
  const { data } = section;
  const sectionStyle = section.style ?? DEFAULT_SECTION_STYLE;
  const columnClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  }[sectionStyle.columns];
  const cards = (
    <div className={cn("grid gap-4", columnClass)}>
      {data.items.map((item, index) => (
        <article
          key={index}
          className="group flex flex-col justify-between rounded-xl border border-hairline bg-surface p-5 transition-colors hover:border-accent/40 sm:p-6"
        >
          <div>
            <div className="mb-5 flex items-center justify-between">
              <span className="tabular text-xs font-semibold tracking-[0.14em] text-accent-dark">
                {String(index + 1).padStart(2, "0")}
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-ink-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-dark"
                aria-hidden
              />
            </div>
            <h3 className="text-base font-semibold tracking-tight text-ink">{item.title}</h3>
            {item.description && (
              <p className="prose-clinical mt-2 text-[13px] leading-6 text-ink-muted">{item.description}</p>
            )}
          </div>
          {(item.duration || item.fee) && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 text-[12px] text-ink-subtle">
              {item.duration && (
                <span className="tabular inline-flex items-center gap-1">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden />
                  {item.duration}
                </span>
              )}
              {item.fee && <span className="tabular font-semibold text-ink">{item.fee}</span>}
            </div>
          )}
        </article>
      ))}
      {data.items.length === 0 && (
        <p className="text-sm italic text-ink-subtle">Add services in the editor to display your areas of care.</p>
      )}
    </div>
  );

  return (
    <SectionShell
      id="services"
      eyebrow="Areas of Care"
      heading={data.heading}
      intro={sectionStyle.layoutVariant === "default" ? data.intro : undefined}
      sectionStyle={sectionStyle}
    >
      {sectionStyle.layoutVariant === "default" || !data.intro ? cards : (
        <div className={cn(
          "grid gap-8 lg:gap-10",
          sectionStyle.layoutVariant === "stacked"
            ? "grid-cols-1"
            : "grid-cols-1 lg:grid-cols-[0.8fr_1.2fr]",
        )}>
          <p className={cn(
            "prose-clinical text-[15px] leading-7 text-ink-muted",
            sectionStyle.layoutVariant === "reversed" && "lg:order-2",
          )}>
            {data.intro}
          </p>
          <div className={cn(sectionStyle.layoutVariant === "reversed" && "lg:order-1")}>{cards}</div>
        </div>
      )}
    </SectionShell>
  );
}
