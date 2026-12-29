/**
 * Shared link / text safety helpers. Kept free of Zod so shared section renderers
 * can be used in both Server and Client Components without extra bundle weight.
 */

/** Only https:, tel: and mailto: are permitted anywhere a user can supply a link. */
export const SAFE_PROTOCOLS = new Set(["https:", "tel:", "mailto:"]);

export function isSafeHref(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  try {
    const url = new URL(trimmed);
    if (!SAFE_PROTOCOLS.has(url.protocol)) return false;
    if (url.protocol === "https:" && !url.hostname.includes(".")) return false;
    if (url.protocol === "mailto:" && !url.pathname.includes("@")) return false;
    if (url.protocol === "tel:" && !/^[+0-9()\-\s]+$/.test(url.pathname)) return false;
    return true;
  } catch {
    return false;
  }
}

/** Same-page anchors used by legacy section CTAs (e.g. #chamber) cannot execute scripts. */
export function isSafeAnchor(value: string): boolean {
  return /^#[a-zA-Z0-9_-]{1,60}$/.test(value.trim());
}

/** Defense-in-depth helper used in renderers: never emit an untrusted href. */
export function safeHref(value?: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  return isSafeHref(trimmed) || isSafeAnchor(trimmed) ? trimmed : undefined;
}

/** Media sources are restricted to HTTPS; never use mailto:, tel: or data: as a media URL. */
export function safeMediaHref(value?: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 1000 || /[\u0000-\u001F\u007F]/.test(trimmed)) return undefined;
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" && url.hostname ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** Builds a tel: link from a free-text phone/WhatsApp number. */
export function telHref(value?: string | null): string | undefined {
  if (!value) return undefined;
  const digits = value.replace(/[^\d+]/g, "");
  const normalized = digits.length >= 6 ? `tel:${digits}` : "";
  return safeHref(normalized);
}

/** React escapes text nodes by default, so raw <script> can never execute. */
export function sanitizeText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, "")
    .trim();
}

export function sanitizeContent<T>(value: T): T {
  if (typeof value === "string") return sanitizeText(value) as T;
  if (Array.isArray(value)) return value.map((item) => sanitizeContent(item)) as T;
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      result[key] = sanitizeContent(entry);
    }
    return result as T;
  }
  return value;
}
