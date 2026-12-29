import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { SiteContentSchema } from "@/lib/schema";
import { getOwnedSite, isValidObjectId, toSiteDTO } from "@/lib/site-service";
import { Site } from "@/models/Site";

export const runtime = "nodejs";

const PatchSiteSchema = z.object({ draft: SiteContentSchema }).strict();

interface Context {
  params: Promise<{ siteId: string }>;
}

export async function GET(req: Request, { params }: Context) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  const { siteId } = await params;
  if (!isValidObjectId(siteId)) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const site = await getOwnedSite(siteId, auth.session.user.id);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  return NextResponse.json(
    { site: toSiteDTO(site) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(req: Request, { params }: Context) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  const { siteId } = await params;
  const site = await getOwnedSite(siteId, auth.session.user.id);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = PatchSiteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Draft validation failed", issues: parsed.error.issues },
      { status: 422 },
    );
  }

  site.draft = parsed.data.draft;
  site.draftUpdatedAt = new Date();
  await site.save();

  return NextResponse.json(
    { site: toSiteDTO(site) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE(req: Request, { params }: Context) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  const { siteId } = await params;
  const site = await getOwnedSite(siteId, auth.session.user.id);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const result = await Site.deleteOne({ _id: site._id, ownerId: auth.session.user.id });
  if (result.deletedCount === 0) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  if (site.publishedAt) {
    revalidatePath(`/p/${site.slug}`);
    revalidateTag(`published-site:${site.slug}`, { expire: 0 });
  }

  return NextResponse.json({ deleted: true });
}
