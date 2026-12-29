import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { SiteContentSchema } from "@/lib/schema";
import { getOwnedSite, toSiteDTO } from "@/lib/site-service";
import { Site } from "@/models/Site";

export const runtime = "nodejs";

interface Context {
  params: Promise<{ siteId: string }>;
}

export async function POST(req: Request, { params }: Context) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  const { siteId } = await params;
  const site = await getOwnedSite(siteId, auth.session.user.id);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  // Publishing always re-validates the persisted draft; client state is never trusted.
  const parsed = SiteContentSchema.safeParse(site.draft);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Draft cannot be published until validation issues are fixed", issues: parsed.error.issues },
      { status: 422 },
    );
  }

  const targetSlug = parsed.data.slug;
  const previousSlug = site.slug;

  if (targetSlug !== previousSlug) {
    const taken = await Site.exists({ slug: targetSlug, _id: { $ne: site._id } });
    if (taken) {
      return NextResponse.json({ error: "This public slug is already taken" }, { status: 409 });
    }
  }

  site.published = parsed.data;
  site.slug = targetSlug;
  site.publishedAt = new Date();
  await site.save();

  revalidatePath(`/p/${targetSlug}`);
  revalidateTag(`published-site:${targetSlug}`, { expire: 0 });
  if (previousSlug !== targetSlug) {
    revalidatePath(`/p/${previousSlug}`);
    revalidateTag(`published-site:${previousSlug}`, { expire: 0 });
  }

  return NextResponse.json(
    {
      site: toSiteDTO(site),
      publicUrl: `/p/${targetSlug}`,
      publishedAt: site.publishedAt.toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
