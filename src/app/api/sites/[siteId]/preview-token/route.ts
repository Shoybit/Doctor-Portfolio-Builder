import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { createPreviewToken, getOwnedSite } from "@/lib/site-service";

export const runtime = "nodejs";

interface Context {
  params: Promise<{ siteId: string }>;
}

export async function GET(req: Request, { params }: Context) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  const { siteId } = await params;
  const site = await getOwnedSite(siteId, auth.session.user.id);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  return NextResponse.json(
    { previewToken: site.previewToken, previewUrl: `/preview/${site.previewToken}` },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** Rotates the private preview link, immediately invalidating the previous token. */
export async function POST(req: Request, { params }: Context) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  const { siteId } = await params;
  const site = await getOwnedSite(siteId, auth.session.user.id);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  site.previewToken = createPreviewToken();
  await site.save();

  return NextResponse.json(
    { previewToken: site.previewToken, previewUrl: `/preview/${site.previewToken}` },
    { headers: { "Cache-Control": "no-store" } },
  );
}
