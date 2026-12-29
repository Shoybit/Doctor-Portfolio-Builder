import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionShellProps {
  id?: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  children: ReactNode;
  className?: string;
  tone?: "default" | "muted";
}

export function SectionShell({
  id,
  eyebrow,
  heading,
  intro,
  children,
  className,
  tone = "default",
}: SectionShellProps) {
  return (
    <section
      id={id}
      className={cn(
        "border-t border-hairline px-5 py-14 sm:px-8 sm:py-18 lg:px-12",
        tone === "muted" ? "bg-[#f6f5f3]" : "bg-surface",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-5xl">
        {(eyebrow || heading || intro) && (
          <header className="mb-9 max-w-2xl">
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
