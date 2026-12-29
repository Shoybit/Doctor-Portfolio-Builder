import { z } from "zod";
import { isSafeAnchor, isSafeHref, sanitizeText } from "@/lib/safety";

export { isSafeHref, isSafeAnchor, safeHref, telHref, sanitizeText, sanitizeContent, SAFE_PROTOCOLS } from "@/lib/safety";

const text = (max = 400) =>
  z
    .string()
    .max(max)
    .transform((value) => sanitizeText(value));

const requiredText = (max = 200) =>
  z
    .string()
    .trim()
    .min(1, "This field is required")
    .max(max)
    .transform((value) => sanitizeText(value));

export const safeLinkSchema = z
  .string()
  .max(500)
  .refine((value) => !value || isSafeHref(value) || isSafeAnchor(value), {
    message: "Links must start with https://, tel:, mailto: or #anchor",
  })
  .transform((value) => value.trim());

export const optionalImageUrlSchema = z
  .string()
  .max(500)
  .refine((value) => !value || /^https:\/\//i.test(value), {
    message: "Image URLs must use https://",
  })
  .transform((value) => value.trim());

/** Canvas images are strictly Cloudinary-hosted https URLs signed via /api/uploads/sign. */
export const cloudinaryImageUrlSchema = z
  .string()
  .max(500)
  .refine((value) => !value || /^https:\/\/res\.cloudinary\.com\/[^\s]+$/i.test(value), {
    message: "Image must be a https://res.cloudinary.com/ URL",
  })
  .transform((value) => value.trim());

/** Restricts CSS color tokens so untrusted strings cannot inject CSS URLs or declarations. */
export const colorSchema = z
  .string()
  .max(40)
  .regex(
    /^(transparent|#[0-9a-fA-F]{3,8}|rgba?\([\d\s.,%]+\))$/,
    "Use a hex, rgb/rgba or transparent color",
  )
  .transform((value) => value.trim());

export const sectionBase = {
  id: z.string().regex(/^[a-zA-Z0-9_-]{3,64}$/, "Invalid section id"),
  enabled: z.boolean().default(true),
};

export const HeroSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("hero"),
  data: z.object({
    doctorName: requiredText(120),
    credentials: text(180),
    specialty: requiredText(120),
    tagline: text(240),
    bio: text(600),
    photoUrl: optionalImageUrlSchema,
    bmdcNumber: text(60),
    location: text(140),
    ctaLabel: text(60),
    ctaHref: safeLinkSchema,
    languages: z.array(text(40)).max(8),
  }),
});

export const AboutSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("about"),
  data: z.object({
    heading: requiredText(120),
    body: text(3000),
    education: z
      .array(
        z.object({
          degree: requiredText(140),
          institution: text(180),
          year: text(30),
        }),
      )
      .max(12),
    experience: z
      .array(
        z.object({
          role: requiredText(140),
          institution: text(180),
          period: text(60),
        }),
      )
      .max(12),
    languages: z.array(text(40)).max(8),
  }),
});

export const ChamberSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("chamber"),
  data: z.object({
    heading: requiredText(120),
    intro: text(500),
    chambers: z
      .array(
        z.object({
          name: requiredText(120),
          address: text(300),
          days: text(120),
          hours: text(120),
          phone: text(40),
          mapUrl: safeLinkSchema,
          notes: text(300),
        }),
      )
      .max(6),
    consultationFee: text(80),
    followUpFee: text(80),
    appointmentNote: text(400),
  }),
});

export const ServicesSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("services"),
  data: z.object({
    heading: requiredText(120),
    intro: text(500),
    items: z
      .array(
        z.object({
          title: requiredText(120),
          description: text(500),
          duration: text(60),
          fee: text(80),
        }),
      )
      .max(12),
  }),
});

export const ContactSectionSchema = z.object({
  ...sectionBase,
  type: z.literal("contact"),
  data: z.object({
    heading: requiredText(120),
    intro: text(500),
    phone: text(50),
    email: text(160),
    address: text(300),
    website: safeLinkSchema,
    whatsapp: text(50),
    hours: text(160),
    emergencyNote: text(400),
  }),
});

export const SectionSchema = z.discriminatedUnion("type", [
  HeroSectionSchema,
  AboutSectionSchema,
  ChamberSectionSchema,
  ServicesSectionSchema,
  ContactSectionSchema,
]);

export type SectionType = z.infer<typeof SectionSchema>["type"];
export type Section = z.infer<typeof SectionSchema>;
export type HeroSection = z.infer<typeof HeroSectionSchema>;
export type AboutSection = z.infer<typeof AboutSectionSchema>;
export type ChamberSection = z.infer<typeof ChamberSectionSchema>;
export type ServicesSection = z.infer<typeof ServicesSectionSchema>;
export type ContactSection = z.infer<typeof ContactSectionSchema>;
export type SectionData<T extends SectionType> = Extract<Section, { type: T }>["data"];

export const SECTION_TYPES: readonly SectionType[] = [
  "hero",
  "about",
  "chamber",
  "services",
  "contact",
] as const;

export const SECTION_LABELS: Record<SectionType, string> = {
  hero: "Hero",
  about: "About",
  chamber: "Chamber & Hours",
  services: "Services",
  contact: "Contact",
};

export const TEMPLATE_IDS = ["classic-clinic", "specialist-editorial", "modern-telehealth"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "editor",
  "login",
  "logout",
  "p",
  "preview",
  "templates",
  "settings",
  "account",
  "dashboard",
  "new",
  "static",
  "_next",
]);

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Slug must be at least 3 characters")
  .max(60, "Slug must be at most 60 characters")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only")
  .refine((value) => !RESERVED_SLUGS.has(value), "This slug is reserved");

/* ---------- Free-form canvas (hybrid mode) ---------- */

export const CANVAS_DESKTOP_WIDTH = 1200;
export const CANVAS_MOBILE_WIDTH = 375;

export const EditorModeSchema = z.enum(["sections", "canvas"]);
export type EditorMode = z.infer<typeof EditorModeSchema>;

export const CanvasViewportSchema = z.enum(["desktop", "mobile"]);
export type CanvasViewport = z.infer<typeof CanvasViewportSchema>;

export const ElementLayoutSchema = z.object({
  x: z.number().min(0).max(2000),
  y: z.number().min(0).max(4000),
  width: z.number().min(24).max(1600),
  height: z.number().min(24).max(2000),
  zIndex: z.number().int().min(0).max(200),
  hidden: z.boolean().default(false),
  locked: z.boolean().default(false),
});
export type ElementLayout = z.infer<typeof ElementLayoutSchema>;

export const ElementStyleSchema = z.object({
  fill: colorSchema.default("transparent"),
  textColor: colorSchema.default("#0f172a"),
  fontSize: z.number().min(10).max(96).default(16),
  fontWeight: z.enum(["400", "500", "600", "700"]).default("400"),
  textAlign: z.enum(["left", "center", "right"]).default("left"),
  borderRadius: z.number().min(0).max(80).default(0),
  borderColor: colorSchema.default("#e7e5e4"),
  shadow: z.boolean().default(false),
  padding: z.number().min(0).max(80).default(0),
});
export type ElementStyle = z.infer<typeof ElementStyleSchema>;

export const DEFAULT_ELEMENT_STYLE: ElementStyle = {
  fill: "transparent",
  textColor: "#0f172a",
  fontSize: 16,
  fontWeight: "400",
  textAlign: "left",
  borderRadius: 0,
  borderColor: "#e7e5e4",
  shadow: false,
  padding: 0,
};

export const PageStyleSchema = z.object({
  backgroundType: z.enum(["solid", "gradient", "image"]).default("solid"),
  backgroundColor: colorSchema.default("#fafaf9"),
  gradientFrom: colorSchema.default("#f0fdfa"),
  gradientTo: colorSchema.default("#ffffff"),
  gradientAngle: z.number().min(0).max(360).default(135),
  backgroundImageUrl: cloudinaryImageUrlSchema.default(""),
  fontFamily: z.enum(["jakarta", "editorial", "bengali"]).default("jakarta"),
  accentColor: colorSchema.default("#0d9488"),
  canvasHeight: z.number().min(600).max(4000).default(1400),
});
export type PageStyle = z.infer<typeof PageStyleSchema>;

export const DEFAULT_PAGE_STYLE: PageStyle = {
  backgroundType: "solid",
  backgroundColor: "#fafaf9",
  gradientFrom: "#f0fdfa",
  gradientTo: "#ffffff",
  gradientAngle: 135,
  backgroundImageUrl: "",
  fontFamily: "jakarta",
  accentColor: "#0d9488",
  canvasHeight: 1400,
};

const canvasElementBase = {
  id: z.string().regex(/^[a-zA-Z0-9_-]{3,64}$/, "Invalid element id"),
  name: text(80).default(""),
  layout: z.object({
    desktop: ElementLayoutSchema,
    mobile: ElementLayoutSchema,
  }),
  style: ElementStyleSchema.default(DEFAULT_ELEMENT_STYLE),
};

export const HeadingElementSchema = z.object({
  ...canvasElementBase,
  type: z.literal("heading"),
  content: z.object({
    text: requiredText(200),
    level: z.enum(["h1", "h2"]).default("h1"),
  }),
});

export const TextElementSchema = z.object({
  ...canvasElementBase,
  type: z.literal("text"),
  content: z.object({ text: text(3000) }),
});

export const DoctorCardElementSchema = z.object({
  ...canvasElementBase,
  type: z.literal("doctor-card"),
  content: z.object({
    name: requiredText(120),
    credentials: text(180),
    specialty: text(140),
    bmdcNumber: text(60),
    bio: text(600),
    photoUrl: cloudinaryImageUrlSchema,
    languages: z.array(text(40)).max(8).default([]),
  }),
});

export const ImageElementSchema = z.object({
  ...canvasElementBase,
  type: z.literal("image"),
  content: z.object({
    src: cloudinaryImageUrlSchema,
    alt: text(160),
  }),
});

export const ButtonElementSchema = z.object({
  ...canvasElementBase,
  type: z.literal("button"),
  content: z.object({
    label: requiredText(80),
    href: safeLinkSchema,
  }),
});

export const ChamberBoxElementSchema = z.object({
  ...canvasElementBase,
  type: z.literal("chamber-box"),
  content: z.object({
    heading: requiredText(120),
    address: text(300),
    days: text(120),
    hours: text(120),
    phone: text(50),
    fee: text(80),
    note: text(400),
    mapUrl: safeLinkSchema,
  }),
});

export const DividerElementSchema = z.object({
  ...canvasElementBase,
  type: z.literal("divider"),
  content: z.object({}).strict(),
});

export const CanvasElementSchema = z.discriminatedUnion("type", [
  HeadingElementSchema,
  TextElementSchema,
  DoctorCardElementSchema,
  ImageElementSchema,
  ButtonElementSchema,
  ChamberBoxElementSchema,
  DividerElementSchema,
]);

export type CanvasElement = z.infer<typeof CanvasElementSchema>;
export type CanvasElementType = CanvasElement["type"];
export type CanvasElementData<T extends CanvasElementType> = Extract<CanvasElement, { type: T }>["content"];
export type PageFontFamily = PageStyle["fontFamily"];

export const CANVAS_ELEMENT_LABELS: Record<CanvasElementType, string> = {
  heading: "Heading",
  text: "Bio Text",
  "doctor-card": "Name / Role Card",
  image: "Photo",
  button: "CTA Button",
  "chamber-box": "Chamber Schedule",
  divider: "Divider",
};

const SiteContentBaseSchema = z.object({
  // Legacy documents without `mode` cleanly default to the section-list editor.
  mode: EditorModeSchema.default("sections"),
  templateId: z.enum(TEMPLATE_IDS),
  slug: slugSchema,
  title: requiredText(120),
  seoTitle: text(160),
  seoDescription: text(320),
  sections: z.array(SectionSchema).max(20).default([]),
  pageStyle: PageStyleSchema.default(DEFAULT_PAGE_STYLE),
  elements: z.array(CanvasElementSchema).max(60).default([]),
});

export const SiteContentSchema = SiteContentBaseSchema.superRefine((value, ctx) => {
    if (value.mode === "sections" && value.sections.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["sections"],
        message: "At least one section is required in sections mode",
      });
    }
    if (value.mode === "canvas" && value.elements.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["elements"],
        message: "Add at least one element in canvas mode",
      });
    }
  });

export type SiteContent = z.infer<typeof SiteContentSchema>;

/** Normalizes legacy docs (no mode/pageStyle/elements) without requiring a DB migration. */
export function normalizeSiteContent(raw: unknown): SiteContent {
  const parsed = SiteContentSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  // Fall back to legacy-safe defaults for any malformed optional canvas fields.
  const fallback = SiteContentSchema.safeParse({
    ...(typeof raw === "object" && raw !== null ? raw : {}),
    mode: "sections",
    pageStyle: DEFAULT_PAGE_STYLE,
    elements: [],
  });
  if (fallback.success) return fallback.data;
  throw new Error("Stored site content is invalid");
}

export const CreateSiteSchema = z.object({
  templateId: z.enum(TEMPLATE_IDS).default("classic-clinic"),
  slug: slugSchema,
  title: requiredText(120).optional(),
});

export const UpdateDraftSchema = SiteContentBaseSchema.partial({ sections: true, title: true });

export const PublishSchema = z.object({
  slug: slugSchema.optional(),
});
