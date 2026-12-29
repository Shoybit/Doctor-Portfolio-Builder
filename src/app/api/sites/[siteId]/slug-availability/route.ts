import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { slugSchema } from "@/lib/schema";
import { getOwnedSite } from "@/lib/site-service";
import { Site } from "@/models/Site";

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

  const parsed = slugSchema.safeParse(new URL(req.url).searchParams.get("slug") ?? "");
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid public slug" }, { status: 400 });
  }

  const taken = await Site.exists({ slug: parsed.data, _id: { $ne: site._id } });
  return NextResponse.json(
    { available: !taken },
    { headers: { "Cache-Control": "no-store" } },
  );
}
