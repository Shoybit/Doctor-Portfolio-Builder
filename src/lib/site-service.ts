import { randomBytes } from "crypto";
import { unstable_cache } from "next/cache";
import type { HydratedDocument } from "mongoose";
import { connectDB } from "@/lib/db";
import { normalizeSiteContent, type SiteContent } from "@/lib/schema";
import { Site, type ISite } from "@/models/Site";

export const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;

export function isValidObjectId(value: string): boolean {
  return OBJECT_ID_RE.test(value);
}

export function createPreviewToken(): string {
  return randomBytes(24).toString("base64url");
}

export interface SiteDTO {
  id: string;
  ownerId: string;
  slug: string;
  draft: SiteContent;
  published: SiteContent | null;
  previewToken: string;
  publishedAt: string | null;
  draftUpdatedAt: string;
  createdAt: string;
  updatedAt: string;
}

function iso(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export function toSiteDTO(site: ISite): SiteDTO {
  return {
    id: String(site._id),
    ownerId: site.ownerId,
    slug: site.slug,
    draft: normalizeSiteContent(site.draft),
    published: site.published ? normalizeSiteContent(site.published) : null,
    previewToken: site.previewToken,
    publishedAt: iso(site.publishedAt),
    draftUpdatedAt: iso(site.draftUpdatedAt) ?? iso(site.updatedAt) ?? new Date().toISOString(),
    createdAt: iso(site.createdAt) ?? new Date().toISOString(),
    updatedAt: iso(site.updatedAt) ?? new Date().toISOString(),
  };
}

/** Every read/mutation for a single site scopes by both _id and ownerId. */
export async function getOwnedSite(
  siteId: string,
  ownerId: string,
): Promise<HydratedDocument<ISite> | null> {
  if (!isValidObjectId(siteId)) return null;
  await connectDB();
  return Site.findOne({ _id: siteId, ownerId });
}

async function queryPublishedSite(slug: string): Promise<SiteContent | null> {
  await connectDB();
  const site = await Site.findOne({ slug, publishedAt: { $ne: null } })
    .select({ published: 1 })
    .lean();
  return site?.published ? normalizeSiteContent(site.published) : null;
}

/** ISR-friendly cached query for /p/[slug]; invalidated via revalidatePath/revalidateTag on publish. */
export function getPublishedSiteContent(slug: string) {
  return unstable_cache(
    async (cachedSlug: string) => queryPublishedSite(cachedSlug),
    ["published-portfolio"],
    { tags: [`published-site:${slug}`], revalidate: 3600 },
  )(slug);
}
