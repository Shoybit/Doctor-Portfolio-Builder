import { z } from "zod";
import { isSafeHref, sanitizeText } from "@/lib/safety";

export { isSafeHref, safeHref, telHref, sanitizeText, sanitizeContent, SAFE_PROTOCOLS } from "@/lib/safety";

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
  .refine((value) => !value || isSafeHref(value), {
    message: "Links must start with https://, tel: or mailto:",
  })
  .transform((value) => value.trim());

export const optionalImageUrlSchema = z
  .string()
  .max(500)
  .refine((value) => !value || /^https:\/\//i.test(value), {
    message: "Image URLs must use https://",
  })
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

export const SiteContentSchema = z.object({
  templateId: z.enum(TEMPLATE_IDS),
  slug: slugSchema,
  title: requiredText(120),
  seoTitle: text(160),
  seoDescription: text(320),
  sections: z.array(SectionSchema).min(1, "At least one section is required").max(20),
});

export type SiteContent = z.infer<typeof SiteContentSchema>;

export const CreateSiteSchema = z.object({
  templateId: z.enum(TEMPLATE_IDS).default("classic-clinic"),
  slug: slugSchema,
  title: requiredText(120).optional(),
});

export const UpdateDraftSchema = SiteContentSchema.partial({ sections: true, title: true });

export const PublishSchema = z.object({
  slug: slugSchema.optional(),
});
