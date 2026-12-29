import type { ReactNode } from "react";
import {
  DEFAULT_SECTION_STYLE,
  sectionBackgroundColorSchema,
  type SectionStyle,
} from "@/lib/schema";
import { cn } from "@/lib/utils";

interface SectionShellProps {
  id?: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  children: ReactNode;
  className?: string;
  tone?: "default" | "muted";
  sectionStyle?: SectionStyle;
}

export function SectionShell({
  id,
  eyebrow,
  heading,
  intro,
  children,
  className,
  tone = "default",
  sectionStyle = DEFAULT_SECTION_STYLE,
}: SectionShellProps) {
  const bgColor = sectionBackgroundColorSchema.safeParse(sectionStyle.bgColor);
  const gradientFrom = sectionBackgroundColorSchema.safeParse(sectionStyle.gradientFrom);
  const gradientTo = sectionBackgroundColorSchema.safeParse(sectionStyle.gradientTo);
  const backgroundStyle =
    sectionStyle.bgType === "solid" && bgColor.success
      ? { backgroundColor: bgColor.data }
      : sectionStyle.bgType === "gradient" && gradientFrom.success && gradientTo.success
        ? { background: `linear-gradient(135deg, ${gradientFrom.data}, ${gradientTo.data})` }
        : undefined;
  const paddingClass = {
    sm: "py-8 sm:py-10",
    md: "py-14 sm:py-18",
    lg: "py-20 sm:py-24",
  }[sectionStyle.paddingY];

  return (
    <section
      id={id}
      className={cn(
        "border-t border-hairline px-5 sm:px-8 lg:px-12",
        paddingClass,
        tone === "muted" ? "bg-[#f6f5f3]" : "bg-surface",
        className,
      )}
      style={{ ...backgroundStyle, textAlign: sectionStyle.textAlign }}
    >
      <div className="mx-auto w-full max-w-5xl">
        {(eyebrow || heading || intro) && (
          <header className={cn("mb-9 max-w-2xl", sectionStyle.textAlign === "center" && "mx-auto")}>
            {eyebrow && (
              <p className="mb-3 text-[11px] font-semibold tracking-[0.18em] text-accent-dark uppercase">
                {eyebrow}
              </p>
            )}
            {heading && (
              <h2 className="font-editorial text-3xl leading-tight font-medium tracking-tight text-ink sm:text-4xl">
                {heading}
              </h2>
            )}
            {intro && (
              <p className="prose-clinical mt-3 text-[15px] leading-7 text-ink-muted">
                {intro}
              </p>
            )}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
