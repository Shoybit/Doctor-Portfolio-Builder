import type { ReactNode } from "react";
import { AlertCircle, Clock3, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { DEFAULT_SECTION_STYLE } from "@/lib/schema";
import { safeHref, telHref } from "@/lib/safety";
import { cn } from "@/lib/utils";
import { SectionShell } from "./SectionShell";
import type { SectionViewProps } from "./types";

type ContactRow = {
  key: string;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
  icon: ReactNode;
};

export function Contact({ section }: SectionViewProps<"contact">) {
  const { data } = section;
  const sectionStyle = section.style ?? DEFAULT_SECTION_STYLE;
  const rows: ContactRow[] = [];

  if (data.phone) {
    rows.push({
      key: "phone",
      label: "Phone",
      value: data.phone,
      href: telHref(data.phone),
      icon: <Phone className="h-4 w-4 text-accent-dark" aria-hidden />,
    });
  }
  if (data.whatsapp) {
    rows.push({
      key: "whatsapp",
      label: "WhatsApp",
      value: data.whatsapp,
      href: telHref(data.whatsapp),
      icon: <MessageCircle className="h-4 w-4 text-accent-dark" aria-hidden />,
    });
  }
  if (data.email) {
    rows.push({
      key: "email",
      label: "Email",
      value: data.email,
      href: safeHref(`mailto:${data.email}`),
      icon: <Mail className="h-4 w-4 text-accent-dark" aria-hidden />,
    });
  }
  if (data.address) {
    rows.push({
      key: "address",
      label: "Address",
      value: data.address,
      icon: <MapPin className="h-4 w-4 text-accent-dark" aria-hidden />,
    });
  }
  if (data.website) {
    const href = safeHref(data.website);
    rows.push({
      key: "website",
      label: "Website",
      value: data.website,
      href,
      external: Boolean(href?.startsWith("https:")),
      icon: <ExternalLink className="h-4 w-4 text-accent-dark" aria-hidden />,
    });
  }

  return (
    <SectionShell
      id="contact"
      eyebrow="Get in Touch"
      heading={data.heading}
      intro={data.intro}
      tone="muted"
      sectionStyle={sectionStyle}
    >
      <div className={cn(
        "grid gap-6",
        sectionStyle.layoutVariant === "stacked"
          ? "grid-cols-1"
          : "grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]",
      )}>
        <div className="rounded-xl border border-hairline bg-surface p-5 sm:p-7">
          <ul className="divide-y divide-hairline">
            {rows.map((row) => (
              <li key={row.key} className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0">
                <span className="mt-0.5 shrink-0">{row.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-ink-subtle uppercase">
                    {row.label}
                  </p>
                  {row.href ? (
                    <a
                      href={row.href}
                      target={row.external ? "_blank" : undefined}
                      rel={row.external ? "noopener noreferrer" : undefined}
                      className="prose-clinical tabular mt-1 inline-block text-[15px] font-medium text-ink hover:text-accent-dark hover:underline"
                    >
                      {row.value}
                    </a>
                  ) : (
                    <p className="prose-clinical tabular mt-1 text-[15px] font-medium text-ink">
                      {row.value}
                    </p>
                  )}
                </div>
              </li>
            ))}
            {rows.length === 0 && (
              <li className="text-sm italic text-ink-subtle">Add contact details in the editor.</li>
            )}
          </ul>
        </div>

        <div className={cn(
          "space-y-4",
          sectionStyle.layoutVariant === "reversed" && "lg:order-first",
        )}>
          {data.hours && (
            <div className="rounded-xl border border-hairline bg-surface p-5 sm:p-6">
              <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-accent-dark uppercase">
                <Clock3 className="h-4 w-4" aria-hidden />
                Contact Hours
              </h3>
              <p className="prose-clinical tabular mt-3 text-[15px] leading-7 text-ink">{data.hours}</p>
            </div>
          )}
          {data.emergencyNote && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-border bg-amber-note px-4 py-3.5 text-[13px] leading-6 text-amber-ink">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <p className="prose-clinical">{data.emergencyNote}</p>
            </div>
          )}
        </div>
      </div>
    </SectionShell>
  );
}
