import { NextResponse } from "next/server";
import { z } from "zod";
import { v2 as cloudinary } from "cloudinary";
import { requireSession } from "@/lib/auth";

export const runtime = "nodejs";

const SignSchema = z.object({
  mediaType: z.enum(["image", "video"]).default("image"),
  folder: z
    .string()
    .max(120)
    .regex(/^[a-zA-Z0-9/_-]*$/, "Invalid folder")
    .optional(),
});

const IMAGE_FORMATS = "jpg,jpeg,png,webp,avif";
const VIDEO_FORMATS = "mp4,mov,webm";
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const VIDEO_MAX_BYTES = 100 * 1024 * 1024;

export async function POST(req: Request) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Media uploads are not configured. Add Cloudinary keys to .env.local." },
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

  const allowedFormats = parsed.data.mediaType === "video" ? VIDEO_FORMATS : IMAGE_FORMATS;
  const maxBytes = parsed.data.mediaType === "video" ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES;
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign: Record<string, string | number> = {
    folder,
    timestamp,
    allowed_formats: allowedFormats,
    resource_type: parsed.data.mediaType,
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
      allowedFormats,
      resourceType: parsed.data.mediaType,
      maxBytes,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
