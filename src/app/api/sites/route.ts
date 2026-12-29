import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { CreateSiteSchema, SiteContentSchema } from "@/lib/schema";
import {
  createPreviewToken,
  toSiteDTO,
} from "@/lib/site-service";
import { createSiteContent } from "@/lib/templates";
import { Site } from "@/models/Site";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  await connectDB();
  const sites = await Site.find({ ownerId: auth.session.user.id }).sort({ updatedAt: -1 });

  return NextResponse.json(
    { sites: sites.map(toSiteDTO) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = CreateSiteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { templateId, slug, title } = parsed.data;
  const draft = createSiteContent(templateId, { slug, title });
  const contentCheck = SiteContentSchema.safeParse(draft);
  if (!contentCheck.success) {
    return NextResponse.json({ error: "Template content is invalid" }, { status: 422 });
  }

  await connectDB();
  if (await Site.exists({ slug })) {
    return NextResponse.json({ error: "This public slug is already taken" }, { status: 409 });
  }

  try {
    const site = await Site.create({
      ownerId: auth.session.user.id,
      slug,
      draft: contentCheck.data,
      published: null,
      previewToken: createPreviewToken(),
      publishedAt: null,
      draftUpdatedAt: new Date(),
    });

    return NextResponse.json({ site: toSiteDTO(site) }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "This public slug is already taken" }, { status: 409 });
    }
    throw error;
  }
}
