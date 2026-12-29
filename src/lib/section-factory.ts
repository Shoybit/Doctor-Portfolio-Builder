import { DEFAULT_SECTION_STYLE, type Section, type SectionType } from "@/lib/schema";

export interface SectionLibraryItem {
  type: SectionType;
  labelEn: string;
  labelBn: string;
  description: string;
}

export const SECTION_LIBRARY: readonly SectionLibraryItem[] = [
  {
    type: "hero",
    labelEn: "Hero",
    labelBn: "হিরো",
    description: "Name, credentials, BMDC number and portrait",
  },
  {
    type: "about",
    labelEn: "About",
    labelBn: "পরিচিতি",
    description: "Biography, training and clinical experience",
  },
  {
    type: "chamber",
    labelEn: "Chamber & Hours",
    labelBn: "চেম্বার ও সময়",
    description: "Visiting hours, addresses and consultation fees",
  },
  {
    type: "services",
    labelEn: "Services",
    labelBn: "সেবাসমূহ",
    description: "Areas of care with duration and fees",
  },
  {
    type: "contact",
    labelEn: "Contact",
    labelBn: "যোগাযোগ",
    description: "Phone, WhatsApp, email and emergency note",
  },
] as const;

let sequence = 0;

/** Client-safe unique id generator (only invoked from user actions). */
export function createSectionId(type: SectionType): string {
  sequence += 1;
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${type}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${type}-${Date.now().toString(36)}-${sequence}`;
}

export function createDefaultSection(type: SectionType): Section {
  const id = createSectionId(type);

  switch (type) {
    case "hero":
      return {
        id,
        type,
        enabled: true,
        style: { ...DEFAULT_SECTION_STYLE },
        data: {
          doctorName: "Dr. Your Name",
          credentials: "MBBS, FCPS",
          specialty: "Specialty",
          tagline: "A calm, evidence-led introduction to your practice.",
          bio: "",
          photoUrl: "",
          bmdcNumber: "",
          location: "",
          ctaLabel: "View Chamber Hours",
          ctaHref: "#chamber",
          languages: ["বাংলা", "English"],
        },
      };
    case "about":
      return {
        id,
        type,
        enabled: true,
        style: { ...DEFAULT_SECTION_STYLE },
        data: {
          heading: "About the Practice",
          body: "",
          education: [{ degree: "MBBS", institution: "", year: "" }],
          experience: [],
          languages: ["বাংলা", "English"],
        },
      };
    case "chamber":
      return {
        id,
        type,
        enabled: true,
        style: { ...DEFAULT_SECTION_STYLE },
        data: {
          heading: "Chamber & Consultation Hours",
          intro: "",
          chambers: [
            {
              name: "Main Chamber",
              address: "",
              days: "Sunday – Thursday",
              hours: "05:00 PM – 09:00 PM",
              phone: "",
              mapUrl: "",
              notes: "",
            },
          ],
          consultationFee: "",
          followUpFee: "",
          appointmentNote: "",
        },
      };
    case "services":
      return {
        id,
        type,
        enabled: true,
        style: { ...DEFAULT_SECTION_STYLE },
        data: {
          heading: "Areas of Care",
          intro: "",
          items: [{ title: "General Consultation", description: "", duration: "30 min", fee: "" }],
        },
      };
    case "contact":
      return {
        id,
        type,
        enabled: true,
        style: { ...DEFAULT_SECTION_STYLE },
        data: {
          heading: "Appointments & Enquiries",
          intro: "",
          phone: "",
          email: "",
          address: "",
          website: "",
          whatsapp: "",
          hours: "",
          emergencyNote: "",
        },
      };
  }
}
