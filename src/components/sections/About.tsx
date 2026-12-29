import { GraduationCap, BriefcaseMedical, Languages } from "lucide-react";
import { DEFAULT_SECTION_STYLE } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { SectionShell } from "./SectionShell";
import type { SectionViewProps } from "./types";

export function About({ section, templateId = "classic-clinic" }: SectionViewProps<"about">) {
  const { data } = section;
  const sectionStyle = section.style ?? DEFAULT_SECTION_STYLE;
  const paragraphs = data.body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <SectionShell
      id="about"
      eyebrow="Profile"
      heading={data.heading}
      tone={templateId === "classic-clinic" ? "default" : "muted"}
      sectionStyle={sectionStyle}
    >
      <div className={cn(
        "grid gap-10 lg:gap-14",
        sectionStyle.layoutVariant === "stacked"
          ? "grid-cols-1"
          : "grid-cols-1 lg:grid-cols-[1fr_0.95fr]",
      )}>
        <div className="prose-clinical space-y-4 text-[15px] leading-8 text-ink-muted">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          {paragraphs.length === 0 && (
            <p className="italic text-ink-subtle">Add a short professional biography in the editor.</p>
          )}
        </div>

        <div className={cn(
          "space-y-7",
          sectionStyle.layoutVariant === "reversed" && "lg:order-first",
        )}>
          {data.education.length > 0 && (
            <div className="rounded-xl border border-hairline bg-surface p-5 sm:p-6">
              <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-accent-dark uppercase">
                <GraduationCap className="h-4 w-4" aria-hidden />
                Education & Training
              </h3>
              <ul className="divide-y divide-hairline">
                {data.education.map((item, index) => (
                  <li key={index} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{item.degree}</p>
                      {item.institution && (
                        <p className="prose-clinical mt-0.5 text-[13px] text-ink-muted">{item.institution}</p>
                      )}
                    </div>
                    {item.year && <span className="tabular text-[13px] font-medium text-ink-subtle">{item.year}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.experience.length > 0 && (
            <div className="rounded-xl border border-hairline bg-surface p-5 sm:p-6">
              <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-accent-dark uppercase">
                <BriefcaseMedical className="h-4 w-4" aria-hidden />
                Clinical Experience
              </h3>
              <ul className="divide-y divide-hairline">
                {data.experience.map((item, index) => (
                  <li key={index} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{item.role}</p>
                      {item.institution && (
                        <p className="prose-clinical mt-0.5 text-[13px] text-ink-muted">{item.institution}</p>
                      )}
                    </div>
                    {item.period && <span className="tabular text-[13px] font-medium text-ink-subtle">{item.period}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.languages.length > 0 && (
            <div className={cn("flex flex-wrap items-center gap-2")}>
              <Languages className="mr-1 h-4 w-4 text-accent-dark" aria-hidden />
              {data.languages.map((language, index) => (
                <span
                  key={index}
                  className="rounded-full border border-hairline bg-surface px-3 py-1 text-xs font-medium text-ink-muted"
                >
                  {language}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </SectionShell>
  );
}
