import type { CSSProperties } from "react";
import { Clock3, ExternalLink, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { CanvasElement, PageFontFamily } from "@/lib/schema";
import { safeHref, telHref } from "@/lib/safety";
import { cn } from "@/lib/utils";

interface CanvasElementViewProps {
  element: CanvasElement;
  accentColor: string;
  fontFamily: PageFontFamily;
}

function fontClass(fontFamily: PageFontFamily): string {
  if (fontFamily === "editorial") return "font-editorial";
  if (fontFamily === "bengali") return "font-bengali";
  return "font-sans";
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Pure shared visual renderer for every free-form element type. */
export function CanvasElementView({ element, accentColor, fontFamily }: CanvasElementViewProps) {
  const s = element.style;
  const baseStyle: CSSProperties = {
    background: s.fill === "transparent" ? undefined : s.fill,
    color: s.textColor,
    fontSize: `${s.fontSize}px`,
    fontWeight: s.fontWeight,
    textAlign: s.textAlign,
    borderRadius: `${s.borderRadius}px`,
    border: s.borderColor === "transparent" ? undefined : `1px solid ${s.borderColor}`,
    boxShadow: s.shadow ? "0 20px 50px -34px rgba(15, 23, 42, 0.32)" : undefined,
    padding: `${s.padding}px`,
  };
  const font = fontClass(fontFamily);

  switch (element.type) {
    case "heading": {
      const Tag = element.content.level === "h2" ? "h2" : "h1";
      return (
        <Tag
          className={cn(
            "prose-clinical h-full w-full overflow-hidden leading-[1.15] tracking-tight",
            font,
          )}
          style={baseStyle}
        >
          {element.content.text}
        </Tag>
      );
    }

    case "text":
      return (
        <p
          className="prose-clinical h-full w-full overflow-hidden leading-[1.65]"
          style={baseStyle}
        >
          {element.content.text}
        </p>
      );

    case "doctor-card": {
      const c = element.content;
      const photo = safeHref(c.photoUrl);
      return (
        <div
          className={cn("prose-clinical flex h-full w-full flex-col overflow-hidden", font)}
          style={{
            ...baseStyle,
            background: s.fill === "transparent" ? "#ffffff" : s.fill,
          }}
        >
          <div className="flex min-h-0 flex-1 items-start gap-4">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photo}
                alt={`Portrait of ${c.name}`}
                className="h-24 w-20 shrink-0 rounded-lg object-cover object-top"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div
                className="flex h-24 w-20 shrink-0 items-center justify-center rounded-lg text-2xl font-semibold"
                style={{ background: "#f0fdfa", color: accentColor }}
                aria-hidden
              >
                {initialsOf(c.name)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-semibold leading-tight text-ink">{c.name}</p>
              {c.credentials && (
                <p className="mt-1 truncate text-[13px] font-medium text-ink-muted">{c.credentials}</p>
              )}
              {c.specialty && (
                <p
                  className="mt-2 inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold"
                  style={{ background: "#f0fdfa", color: accentColor }}
                >
                  {c.specialty}
                </p>
              )}
              {c.bmdcNumber && (
                <p
                  className="tabular mt-2 flex items-center gap-1 text-[11px] font-medium text-ink-subtle"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: accentColor }} aria-hidden />
                  BMDC Reg. {c.bmdcNumber}
                </p>
              )}
            </div>
          </div>
          {c.bio && <p className="mt-3 line-clamp-4 text-[13px] leading-6 text-ink-muted">{c.bio}</p>}
          {c.languages.length > 0 && (
            <p lang="bn" className="mt-auto pt-2 text-[11px] text-ink-subtle">
              {c.languages.join(" · ")}
            </p>
          )}
        </div>
      );
    }

    case "image": {
      const src = safeHref(element.content.src);
      return (
        <div
          className="flex h-full w-full items-center justify-center overflow-hidden bg-[#f5f5f4]"
          style={{ ...baseStyle, background: s.fill === "transparent" ? "#f5f5f4" : s.fill }}
        >
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={element.content.alt || "Portfolio image"}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="px-4 text-center text-[12px] text-ink-subtle">
              Add a Cloudinary photo in the inspector
            </span>
          )}
        </div>
      );
    }

    case "button": {
      const href = safeHref(element.content.href);
      const inner = (
        <span className="flex h-full w-full items-center justify-center gap-1.5 truncate">
          {element.content.label}
        </span>
      );
      const common: CSSProperties = {
        ...baseStyle,
        background: s.fill === "transparent" ? accentColor : s.fill,
        color: s.textColor,
        textAlign: "center",
      };
      return href ? (
        <a
          href={href}
          target={href.startsWith("https:") ? "_blank" : undefined}
          rel={href.startsWith("https:") ? "noopener noreferrer" : undefined}
          className={cn("prose-clinical flex h-full w-full items-center justify-center", font)}
          style={common}
        >
          {inner}
        </a>
      ) : (
        <div className={cn("flex h-full w-full items-center justify-center", font)} style={common}>
          {inner}
        </div>
      );
    }

    case "chamber-box": {
      const c = element.content;
      const mapHref = safeHref(c.mapUrl);
      const phoneHref = telHref(c.phone);
      return (
        <div
          className={cn("prose-clinical flex h-full w-full flex-col overflow-hidden", font)}
          style={{
            ...baseStyle,
            background: s.fill === "transparent" ? "#ffffff" : s.fill,
          }}
        >
          <p className="text-base font-semibold tracking-tight text-ink">{c.heading}</p>
          <div className="tabular mt-3 grid gap-1.5 text-[13px]">
            {c.days && (
              <div className="flex justify-between gap-3 border-b border-hairline pb-1.5">
                <span className="text-ink-subtle">Days</span>
                <span className="text-right font-semibold text-ink">{c.days}</span>
              </div>
            )}
            {c.hours && (
              <div className="flex justify-between gap-3 border-b border-hairline pb-1.5">
                <span className="inline-flex items-center gap-1 text-ink-subtle">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden /> Hours
                </span>
                <span className="text-right font-semibold text-ink">{c.hours}</span>
              </div>
            )}
            {c.fee && (
              <div className="flex justify-between gap-3">
                <span className="text-ink-subtle">Consultation</span>
                <span className="text-right font-semibold text-ink">{c.fee}</span>
              </div>
            )}
          </div>
          {c.address && (
            <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-5 text-ink-muted">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-subtle" aria-hidden />
              <span>{c.address}</span>
            </p>
          )}
          {c.note && (
            <p className="mt-2 rounded-md border border-amber-border bg-amber-note px-2 py-1 text-[11px] leading-5 text-amber-ink">
              {c.note}
            </p>
          )}
          {(phoneHref || mapHref) && (
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-2 text-[12px] font-semibold">
              {phoneHref && (
                <a href={phoneHref} className="tabular inline-flex items-center gap-1" style={{ color: accentColor }}>
                  <Phone className="h-3 w-3" aria-hidden /> {c.phone}
                </a>
              )}
              {mapHref && (
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-ink"
                >
                  Directions <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              )}
            </div>
          )}
        </div>
      );
    }

    case "divider":
      return (
        <div className="flex h-full w-full items-center">
          <div
            className="h-px w-full"
            style={{ background: s.borderColor === "transparent" ? "#e7e5e4" : s.borderColor }}
          />
        </div>
      );
  }
}
