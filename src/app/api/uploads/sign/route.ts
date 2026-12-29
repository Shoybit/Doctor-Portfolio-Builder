import { NextResponse } from "next/server";
import { z } from "zod";
import { v2 as cloudinary } from "cloudinary";
import { requireSession } from "@/lib/auth";

export const runtime = "nodejs";

const SignSchema = z.object({
  folder: z
    .string()
    .max(120)
    .regex(/^[a-zA-Z0-9/_-]*$/, "Invalid folder")
    .optional(),
});

const ALLOWED_FORMATS = "jpg,jpeg,png,webp,avif";
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Image uploads are not configured. Add Cloudinary keys to .env.local." },
      { status: 503 },
    );
  }

  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    // Empty body is valid; default folder is derived from the authenticated user.
  }

  const parsed = SignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid upload options" }, { status: 400 });
  }

  const userSegment = auth.session.user.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  const folder = parsed.data.folder
    ? `doctor-portfolios/${userSegment}/${parsed.data.folder}`
    : `doctor-portfolios/${userSegment}`;

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign: Record<string, string | number> = {
    folder,
    timestamp,
    allowed_formats: ALLOWED_FORMATS,
    resource_type: "image",
    tags: "doctor-portfolio",
  };
  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return NextResponse.json(
    {
      cloudName,
      apiKey,
      timestamp,
      signature,
      folder,
      allowedFormats: ALLOWED_FORMATS,
      resourceType: "image",
      maxBytes: MAX_BYTES,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
