import type { CSSProperties, ReactNode } from "react";
import { CalendarCheck, Clock3, ExternalLink, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { CanvasElement, PageFontFamily } from "@/lib/schema";
import { safeHref, safeMediaHref, telHref } from "@/lib/safety";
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

function elementFontClass(
  elementFont: CanvasElement["style"]["fontFamily"],
  pageFont: PageFontFamily,
): string {
  return fontClass(elementFont === "inherit" ? pageFont : elementFont);
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function commonBorder(borderColor: string): string | undefined {
  return borderColor === "transparent" ? undefined : `1px solid ${borderColor}`;
}

function InfoRow({ label, value }: { label: ReactNode; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-hairline pb-1.5 last:border-0">
      <span className="inline-flex items-center gap-1 text-ink-subtle">{label}</span>
      <span className="text-right font-semibold text-ink">{value}</span>
    </div>
  );
}

interface BackgroundMediaProps {
  backgroundType: "solid" | "gradient" | "image" | "video";
  imageUrl: string;
  videoUrl: string;
  posterUrl: string;
  overlayTint: string;
}

function BackgroundMedia({
  backgroundType,
  imageUrl,
  videoUrl,
  posterUrl,
  overlayTint,
}: BackgroundMediaProps) {
  const image = safeMediaHref(imageUrl);
  const video = safeMediaHref(videoUrl);
  const poster = safeMediaHref(posterUrl);
  if (backgroundType === "image" && image?.startsWith("https://res.cloudinary.com/")) {
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: overlayTint }} />
      </>
    );
  }
  if (backgroundType === "video" && video) {
    return (
      <>
        <video src={video} poster={poster} autoPlay muted loop playsInline aria-hidden tabIndex={-1} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: overlayTint }} />
      </>
    );
  }
  return null;
}

function backgroundStyle(
  type: "solid" | "gradient" | "image" | "video",
  color: string,
  from: string,
  to: string,
  angle: number,
): CSSProperties {
  if (type === "gradient") {
    return { backgroundImage: `linear-gradient(${angle}deg, ${from}, ${to})` };
  }
  return { backgroundColor: color };
}

function ActionLink({ href, label }: { href: string; label: string }) {
  const safe = safeHref(href);
  if (!label || !safe) return null;
  return (
    <a
      href={safe}
      target={safe.startsWith("https:") ? "_blank" : undefined}
      rel={safe.startsWith("https:") ? "noopener noreferrer" : undefined}
      className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#0f766e] shadow-sm"
    >
      {label}
    </a>
  );
}

/** Pure shared visual renderer for every free-form element type. */
export function CanvasElementView({ element, accentColor, fontFamily }: CanvasElementViewProps) {
  const s = element.style;
  const baseStyle: CSSProperties = {
    background: s.fill === "transparent" ? undefined : s.fill,
    color: s.textColor,
    fontSize: `${s.fontSize}px`,
    fontWeight: s.fontWeight,
    lineHeight: s.lineHeight,
    textAlign: s.textAlign,
    opacity: s.opacity,
    borderRadius: `${s.borderRadius}px`,
    border: s.borderColor === "transparent" ? undefined : `1px solid ${s.borderColor}`,
    boxShadow: s.shadow ? "0 20px 50px -34px rgba(15, 23, 42, 0.32)" : undefined,
    padding: `${s.padding}px`,
  };
  const font = elementFontClass(s.fontFamily, fontFamily);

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
      if (element.content.format === "heading") {
        const Tag = element.content.level;
        return (
          <Tag className={cn("prose-clinical h-full w-full overflow-hidden tracking-tight", font)} style={baseStyle}>
            {element.content.text}
          </Tag>
        );
      }
      return (
        <p
          className={cn("prose-clinical h-full w-full overflow-hidden leading-[1.65]", font)}
          style={baseStyle}
        >
          {element.content.text}
        </p>
      );

    case "box":
      return (
        <div
          className={cn("relative h-full w-full overflow-hidden", font)}
          style={{
            ...baseStyle,
            ...backgroundStyle(
              element.content.backgroundType,
              element.content.backgroundColor,
              element.content.gradientFrom,
              element.content.gradientTo,
              element.content.gradientAngle,
            ),
          }}
        >
          <BackgroundMedia
            backgroundType={element.content.backgroundType}
            imageUrl={element.content.backgroundImageUrl}
            videoUrl={element.content.backgroundVideoUrl}
            posterUrl={element.content.backgroundVideoPoster}
            overlayTint={element.content.overlayTint}
          />
          {element.content.text && (
            <div className="relative z-10 h-full w-full whitespace-pre-wrap">{element.content.text}</div>
          )}
        </div>
      );

    case "hero-banner":
      return (
        <div
          className={cn("relative flex h-full w-full flex-col justify-center overflow-hidden", font)}
          style={{
            ...baseStyle,
            ...backgroundStyle(
              element.content.backgroundType,
              element.content.backgroundColor,
              element.content.gradientFrom,
              element.content.gradientTo,
              element.content.gradientAngle,
            ),
          }}
        >
          <BackgroundMedia
            backgroundType={element.content.backgroundType}
            imageUrl={element.content.backgroundImageUrl}
            videoUrl={element.content.backgroundVideoUrl}
            posterUrl={element.content.backgroundVideoPoster}
            overlayTint={element.content.overlayTint}
          />
          <div className="relative z-10">
            <h2 className="whitespace-pre-wrap text-3xl font-semibold leading-tight tracking-tight">{element.content.heading}</h2>
            {element.content.subtext && <p className="mt-3 whitespace-pre-wrap text-base leading-7">{element.content.subtext}</p>}
            <ActionLink href={element.content.ctaHref} label={element.content.ctaLabel} />
          </div>
        </div>
      );

    case "video-banner": {
      const videoUrl = safeMediaHref(element.content.videoUrl);
      const posterUrl = safeMediaHref(element.content.posterUrl);
      return (
        <div className={cn("relative flex h-full w-full flex-col justify-center overflow-hidden", font)} style={{ ...baseStyle, background: s.fill === "transparent" ? "#0f172a" : s.fill }}>
          {videoUrl && (
            <video
              src={videoUrl}
              poster={posterUrl?.startsWith("https://res.cloudinary.com/") ? posterUrl : undefined}
              autoPlay={!element.content.showControls}
              muted={element.content.muted || !element.content.showControls}
              loop={!element.content.showControls}
              playsInline
              controls={element.content.showControls}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          {!videoUrl && posterUrl?.startsWith("https://res.cloudinary.com/") && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={posterUrl} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: element.content.overlayTint }} />
          <div className="relative z-10">
            {element.content.heading && <h2 className="whitespace-pre-wrap text-3xl font-semibold leading-tight tracking-tight">{element.content.heading}</h2>}
            {element.content.subtext && <p className="mt-3 whitespace-pre-wrap text-base leading-7">{element.content.subtext}</p>}
            <ActionLink href={element.content.ctaHref} label={element.content.ctaLabel} />
            {!videoUrl && <p className="text-sm text-white/80">Add a valid HTTPS video URL in the inspector.</p>}
          </div>
        </div>
      );
    }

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
                style={{ background: "#f0fdfa", color: "#0f766e" }}
                aria-hidden
              >
                {initialsOf(c.name)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-semibold leading-tight text-ink">{c.name}</p>
              {(c.degrees || c.credentials) && (
                <p className="mt-1 truncate text-[13px] font-medium text-ink-muted">{c.degrees || c.credentials}</p>
              )}
              {c.specialty && (
                <p
                  className="mt-2 inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold"
                  style={{ background: "#f0fdfa", color: accentColor }}
                >
                  {c.specialty}
                </p>
              )}
              {c.showBmdc && (c.bmdcRegNo || c.bmdcNumber) && (
                <p
                  className="tabular mt-2 flex items-center gap-1 text-[11px] font-medium text-ink-subtle"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: accentColor }} aria-hidden />
                  BMDC Reg. {c.bmdcRegNo || c.bmdcNumber}
                </p>
              )}
              {c.showExperience && c.experience && (
                <p className="tabular mt-2 text-[11px] font-medium text-ink-subtle">
                  {c.experience} years of experience
                </p>
              )}
            </div>
          </div>
          {c.tagline && <p className="mt-3 text-[13px] font-medium text-ink">{c.tagline}</p>}
          {c.bio && <p className="mt-3 line-clamp-4 text-[13px] leading-6 text-ink-muted">{c.bio}</p>}
          {c.showLanguages && c.languages.length > 0 && (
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
              className={cn("h-full w-full", element.content.fit === "contain" ? "object-contain" : "object-cover")}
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
      const common: CSSProperties = {
        ...baseStyle,
        background:
          element.content.variant === "outline"
            ? "#ffffff"
            : s.fill === "transparent"
              ? accentColor
              : s.fill,
        color: element.content.variant === "outline" ? accentColor : s.textColor,
        border:
          element.content.variant === "outline"
            ? `1px solid ${accentColor}`
            : commonBorder(s.borderColor),
        textAlign: "center",
      };
      const commonInner = (
        <span className="flex h-full w-full items-center justify-center gap-1.5 truncate">
          {element.content.showIcon && <CalendarCheck className="h-4 w-4 shrink-0" aria-hidden />}
          {element.content.label}
        </span>
      );
      return href ? (
        <a
          href={href}
          target={href.startsWith("https:") ? "_blank" : undefined}
          rel={href.startsWith("https:") ? "noopener noreferrer" : undefined}
          className={cn("prose-clinical flex h-full w-full items-center justify-center", font)}
          style={common}
        >
          {commonInner}
        </a>
      ) : (
        <div className={cn("flex h-full w-full items-center justify-center", font)} style={common}>
          {commonInner}
        </div>
      );
    }

    case "chamber-box": {
      const c = element.content;
      const chambers = c.chambers.length
        ? c.chambers
        : [{
            name: "",
            address: c.address,
            days: c.days,
            hours: c.hours,
            fee: c.fee,
            phone: c.phone,
            note: c.note,
            mapUrl: c.mapUrl,
          }];
      return (
        <div
          className={cn("prose-clinical flex h-full w-full flex-col overflow-hidden", font)}
          style={{
            ...baseStyle,
            background: s.fill === "transparent" ? "#ffffff" : s.fill,
          }}
        >
          <p className="text-base font-semibold tracking-tight text-ink">{c.heading}</p>
          <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto">
            {chambers.map((chamber, index) => {
              const mapHref = safeHref(chamber.mapUrl);
              const phoneHref = telHref(chamber.phone);
              return (
                <div key={`${chamber.name}-${index}`} className="rounded-lg border border-hairline p-3">
                  {chamber.name && <p className="mb-2 text-sm font-semibold text-ink">{chamber.name}</p>}
                  <div className="tabular grid gap-1.5 text-[13px]">
                    {chamber.days && <InfoRow label="Days" value={chamber.days} />}
                    {chamber.hours && (
                      <InfoRow label={<><Clock3 className="h-3.5 w-3.5" aria-hidden /> Hours</>} value={chamber.hours} />
                    )}
                    {chamber.fee && <InfoRow label="Consultation" value={chamber.fee} />}
                  </div>
                  {chamber.address && (
                    <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-5 text-ink-muted">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-subtle" aria-hidden />
                      <span>{chamber.address}</span>
                    </p>
                  )}
                  {chamber.note && (
                    <p className="mt-2 rounded-md border border-amber-border bg-amber-note px-2 py-1 text-[11px] leading-5 text-amber-ink">
                      {chamber.note}
                    </p>
                  )}
                  {(phoneHref || mapHref) && (
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] font-semibold">
                      {phoneHref && (
                        <a href={phoneHref} className="tabular inline-flex items-center gap-1" style={{ color: accentColor }}>
                          <Phone className="h-3 w-3" aria-hidden /> {chamber.phone}
                        </a>
                      )}
                      {mapHref && (
                        <a href={mapHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ink">
                          Directions <ExternalLink className="h-3 w-3" aria-hidden />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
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
