import { ArrowUpRight, Clock3 } from "lucide-react";
import { SectionShell } from "./SectionShell";
import type { SectionViewProps } from "./types";

export function Services({ section }: SectionViewProps<"services">) {
  const { data } = section;

  return (
    <SectionShell
      id="services"
      eyebrow="Areas of Care"
      heading={data.heading}
      intro={data.intro}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
    </SectionShell>
  );
}
