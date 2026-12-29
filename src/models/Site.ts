import { Schema, model, models, type Model, type Types } from "mongoose";
import { slugSchema, type SiteContent } from "@/lib/schema";

export interface ISite {
  _id: Types.ObjectId;
  ownerId: string;
  slug: string;
  draft: SiteContent;
  published: SiteContent | null;
  previewToken: string;
  publishedAt: Date | null;
  draftUpdatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Sections are stored as Mixed because they are a Zod-validated discriminated union.
 * Validation strictly happens in src/lib/schema.ts before any write or publish.
 */
const SiteContentSubSchema = new Schema(
  {
    templateId: { type: String, required: true, enum: ["classic-clinic", "specialist-editorial", "modern-telehealth"] },
    slug: { type: String, required: true },
    title: { type: String, required: true },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    mode: { type: String, enum: ["sections", "canvas"], default: "sections" },
    pageStyle: { type: Schema.Types.Mixed, default: undefined },
    sections: { type: Schema.Types.Mixed, required: true, default: [] },
    elements: { type: Schema.Types.Mixed, default: [] },
  },
  { _id: false, strict: false },
);

const SiteSchema = new Schema<ISite>(
  {
    ownerId: { type: String, required: true, index: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: (value: string) => slugSchema.safeParse(value).success,
        message: "Invalid slug",
      },
    },
    draft: { type: SiteContentSubSchema, required: true },
    published: { type: SiteContentSubSchema, default: null },
    previewToken: { type: String, required: true, unique: true },
    publishedAt: { type: Date, default: null },
    draftUpdatedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true },
);

SiteSchema.index({ ownerId: 1, updatedAt: -1 });
SiteSchema.index({ publishedAt: -1 });

export const Site: Model<ISite> =
  (models.Site as Model<ISite>) || model<ISite>("Site", SiteSchema);

export async function generateUniqueSlug(base: string): Promise<string> {
  const { connectDB } = await import("@/lib/db");
  await connectDB();
  const exists = await Site.exists({ slug: base });
  if (!exists) return base;
  for (let i = 2; i <= 50; i++) {
    const candidate = `${base}-${i}`.slice(0, 60);
    const taken = await Site.exists({ slug: candidate });
    if (!taken) return candidate;
  }
  throw new Error("Could not generate a unique slug. Try another name.");
}
