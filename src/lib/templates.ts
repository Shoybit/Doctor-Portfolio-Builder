import { z } from "zod";
import {
  normalizeSiteContent,
  SiteContentSchema,
  type SiteContent,
  type TemplateId,
} from "@/lib/schema";

/** Presets use the legacy section shape and are normalized to the hybrid SiteContent on load. */
type LegacyPreset = Omit<z.input<typeof SiteContentSchema>, "mode" | "pageStyle" | "elements">;

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  specialty: string;
  description: string;
  highlights: string[];
  accent: string;
  sectionOrder: string[];
}

export const TEMPLATE_META: readonly TemplateMeta[] = [
  {
    id: "classic-clinic",
    name: "Classic Clinic",
    specialty: "General & Internal Medicine",
    description:
      "A calm, appointment-first layout that puts chamber hours, consultation fees and BMDC credentials above the fold.",
    highlights: ["Chamber hours near the top", "Tabular fee card", "Warm stone & medical teal"],
    accent: "#0d9488",
    sectionOrder: ["Hero", "Chamber", "About", "Services", "Contact"],
  },
  {
    id: "specialist-editorial",
    name: "Specialist Editorial",
    specialty: "Cardiology & Consultants",
    description:
      "A considered, publication-grade profile with editorial typography, training history and a detailed scope of care.",
    highlights: ["Editorial serif headings", "Education & experience ledger", "Deep emerald accent"],
    accent: "#047857",
    sectionOrder: ["Hero", "About", "Services", "Chamber", "Contact"],
  },
  {
    id: "modern-telehealth",
    name: "Modern Telehealth",
    specialty: "Pediatrics & Online Care",
    description:
      "A crisp digital-first portfolio highlighting virtual consultations, WhatsApp booking and clear visit windows.",
    highlights: ["Online-first services", "WhatsApp & phone access", "Clean cyan-teal accent"],
    accent: "#0e7490",
    sectionOrder: ["Hero", "Services", "Chamber", "About", "Contact"],
  },
] as const;

const CLASSIC_CLINIC: LegacyPreset = {
  templateId: "classic-clinic",
  slug: "dr-farhana-rahman",
  title: "Dr. Farhana Rahman — Internal Medicine",
  seoTitle: "Dr. Farhana Rahman | Internal Medicine Specialist, Dhaka",
  seoDescription:
    "Consult Dr. Farhana Rahman, MBBS, FCPS (Internal Medicine). Chamber hours, consultation fees and appointment information in Dhanmondi, Dhaka.",
  sections: [
    {
      id: "hero-farhana",
      type: "hero",
      enabled: true,
      data: {
        doctorName: "Dr. Farhana Rahman",
        credentials: "MBBS, FCPS (Internal Medicine)",
        specialty: "Internal Medicine & General Practitioner",
        tagline: "Thoughtful, evidence-led care for every stage of adult life.",
        bio: "Providing careful diagnosis, long-term management of chronic conditions and clear guidance for patients and their families.",
        photoUrl: "",
        bmdcNumber: "148392",
        location: "Dhanmondi, Dhaka",
        ctaLabel: "View Chamber Hours",
        ctaHref: "#chamber",
        languages: ["বাংলা", "English"],
      },
    },
    {
      id: "chamber-farhana",
      type: "chamber",
      enabled: true,
      data: {
        heading: "Chamber & Consultation Hours",
        intro: "In-person consultations by appointment. Please arrive ten minutes before your scheduled slot.",
        chambers: [
          {
            name: "Dhanmondi Consultation Chamber",
            address: "House 24, Road 7, Dhanmondi, Dhaka 1209",
            days: "Saturday – Thursday",
            hours: "05:00 PM – 09:00 PM",
            phone: "+880 1711 234567",
            mapUrl: "https://maps.google.com/?q=Dhanmondi+Dhaka",
            notes: "Closed on Fridays and public holidays.",
          },
          {
            name: "Mirpur Community Clinic",
            address: "Section 6, Mirpur, Dhaka 1216",
            days: "Monday & Wednesday",
            hours: "10:00 AM – 01:00 PM",
            phone: "+880 1711 234567",
            mapUrl: "",
            notes: "Regular follow-ups and preventive health checks.",
          },
        ],
        consultationFee: "৳ 1,200",
        followUpFee: "৳ 800",
        appointmentNote:
          "For same-day appointments, please call the chamber between 02:00 PM and 04:30 PM. Bring previous reports and a list of current medications.",
      },
    },
    {
      id: "about-farhana",
      type: "about",
      enabled: true,
      data: {
        heading: "About the Practice",
        body: "I believe good internal medicine begins with listening. My practice focuses on accurate diagnosis and practical, sustainable treatment plans for diabetes, hypertension, respiratory illness and general adult health.\n\nConsultations are unhurried, with time reserved to explain test results, medication choices and preventive steps in plain language.",
        education: [
          { degree: "FCPS (Internal Medicine)", institution: "Bangladesh College of Physicians and Surgeons", year: "2016" },
          { degree: "MBBS", institution: "Dhaka Medical College", year: "2010" },
        ],
        experience: [
          { role: "Consultant, Internal Medicine", institution: "Square Hospital, Dhaka", period: "2019 – Present" },
          { role: "Registrar, Medicine", institution: "Bangabandhu Sheikh Mujib Medical University", period: "2014 – 2018" },
        ],
        languages: ["বাংলা", "English"],
      },
    },
    {
      id: "services-farhana",
      type: "services",
      enabled: true,
      data: {
        heading: "Areas of Care",
        intro: "Comprehensive outpatient evaluation and continuing care for adults.",
        items: [
          { title: "Diabetes & Hypertension", description: "Long-term monitoring, medication review and lifestyle planning.", duration: "30 min", fee: "৳ 1,200" },
          { title: "Respiratory & Fever Evaluation", description: "Assessment of persistent cough, asthma and acute febrile illness.", duration: "25 min", fee: "৳ 1,200" },
          { title: "Preventive Health Checks", description: "Age-appropriate screening, vaccination guidance and risk review.", duration: "30 min", fee: "৳ 1,500" },
        ],
      },
    },
    {
      id: "contact-farhana",
      type: "contact",
      enabled: true,
      data: {
        heading: "Appointments & Enquiries",
        intro: "Reach the chamber desk for scheduling and report-related questions.",
        phone: "+880 1711 234567",
        email: "chamber@drfarhana.example",
        address: "House 24, Road 7, Dhanmondi, Dhaka 1209",
        website: "",
        whatsapp: "",
        hours: "Saturday – Thursday, 02:00 PM – 09:00 PM",
        emergencyNote: "This portfolio is for appointment information only. In an emergency, please attend the nearest hospital emergency department.",
      },
    },
  ],
};

const SPECIALIST_EDITORIAL: LegacyPreset = {
  templateId: "specialist-editorial",
  slug: "dr-arif-mahmud",
  title: "Dr. Arif Mahmud — Cardiology",
  seoTitle: "Dr. Arif Mahmud | Consultant Cardiologist, Chattogram",
  seoDescription:
    "Dr. Arif Mahmud, MBBS, MD (Cardiology). Specialist consultation, cardiac diagnostics and chamber schedule in Chattogram.",
  sections: [
    {
      id: "hero-arif",
      type: "hero",
      enabled: true,
      data: {
        doctorName: "Dr. Arif Mahmud",
        credentials: "MBBS, MD (Cardiology), FACC",
        specialty: "Consultant Cardiologist",
        tagline: "Precision in diagnosis, clarity in every conversation.",
        bio: "Dedicated to the evaluation and long-term management of cardiovascular disease, with a focus on preventive cardiology and non-invasive imaging.",
        photoUrl: "",
        bmdcNumber: "112745",
        location: "Chattogram",
        ctaLabel: "Book a Consultation",
        ctaHref: "#contact",
        languages: ["বাংলা", "English"],
      },
    },
    {
      id: "about-arif",
      type: "about",
      enabled: true,
      data: {
        heading: "Clinical Philosophy & Training",
        body: "Cardiovascular care is most effective when patients understand their condition as clearly as their clinician does. Every consultation combines careful history-taking with appropriate investigation and an explained treatment plan.\n\nMy work spans outpatient cardiology, echocardiography and preventive risk assessment for patients with hypertension, coronary disease and heart failure.",
        education: [
          { degree: "MD (Cardiology)", institution: "Bangabandhu Sheikh Mujib Medical University", year: "2015" },
          { degree: "MBBS", institution: "Chattogram Medical College", year: "2008" },
        ],
        experience: [
          { role: "Consultant Cardiologist", institution: "Chattogram Cardiology Centre", period: "2018 – Present" },
          { role: "Assistant Professor, Cardiology", institution: "Chattogram Medical College Hospital", period: "2015 – 2018" },
        ],
        languages: ["বাংলা", "English"],
      },
    },
    {
      id: "services-arif",
      type: "services",
      enabled: true,
      data: {
        heading: "Specialist Services",
        intro: "Investigations and consultations tailored to cardiovascular risk and symptom presentation.",
        items: [
          { title: "Echocardiography", description: "Transthoracic cardiac ultrasound with detailed structural and functional reporting.", duration: "40 min", fee: "৳ 2,500" },
          { title: "Hypertension & Lipid Clinic", description: "Structured risk stratification and evidence-based medication optimisation.", duration: "30 min", fee: "৳ 1,800" },
          { title: "Chest Pain & Palpitation Review", description: "ECG interpretation, clinical assessment and appropriate referral pathway.", duration: "30 min", fee: "৳ 1,800" },
          { title: "Pre-operative Cardiac Clearance", description: "Risk evaluation and guidance ahead of elective surgical procedures.", duration: "35 min", fee: "৳ 2,000" },
        ],
      },
    },
    {
      id: "chamber-arif",
      type: "chamber",
      enabled: true,
      data: {
        heading: "Chamber Schedule",
        intro: "Consultations and echocardiography are scheduled in separate time blocks to minimize waiting.",
        chambers: [
          {
            name: "Agrabad Specialist Chamber",
            address: "Level 4, CDA Avenue, Agrabad, Chattogram",
            days: "Sunday – Thursday",
            hours: "04:00 PM – 08:30 PM",
            phone: "+880 1819 334455",
            mapUrl: "https://maps.google.com/?q=Agrabad+Chattogram",
            notes: "Echocardiography by prior appointment only.",
          },
        ],
        consultationFee: "৳ 1,800",
        followUpFee: "৳ 1,200",
        appointmentNote: "Please bring recent ECG, echocardiogram reports and current prescriptions at your first visit.",
      },
    },
    {
      id: "contact-arif",
      type: "contact",
      enabled: true,
      data: {
        heading: "Contact the Chamber",
        intro: "For appointments, report collection and scheduling enquiries.",
        phone: "+880 1819 334455",
        email: "appointment@drarifmahmud.example",
        address: "Level 4, CDA Avenue, Agrabad, Chattogram",
        website: "https://example.org/cardiology-notes",
        whatsapp: "",
        hours: "Sunday – Thursday, 03:00 PM – 08:30 PM",
        emergencyNote: "For acute chest pain, breathlessness or suspected cardiac emergency, call emergency services or attend the nearest emergency department immediately.",
      },
    },
  ],
};

const MODERN_TELEHEALTH: LegacyPreset = {
  templateId: "modern-telehealth",
  slug: "dr-nusrat-jahan",
  title: "Dr. Nusrat Jahan — Pediatrics & Online Care",
  seoTitle: "Dr. Nusrat Jahan | Pediatrician & Teleconsultation, Sylhet",
  seoDescription:
    "Dr. Nusrat Jahan, MBBS, DCH, MCPS. In-person pediatric care in Sylhet and secure video consultations for children.",
  sections: [
    {
      id: "hero-nusrat",
      type: "hero",
      enabled: true,
      data: {
        doctorName: "Dr. Nusrat Jahan",
        credentials: "MBBS, DCH, MCPS (Pediatrics)",
        specialty: "Pediatrics & Child Health",
        tagline: "Gentle, reassuring care for children — in clinic or from home.",
        bio: "Supporting parents with clear guidance on child health, growth, nutrition and common illnesses through both clinic visits and online consultations.",
        photoUrl: "",
        bmdcNumber: "165018",
        location: "Sylhet · Online Consultations",
        ctaLabel: "See Online Slots",
        ctaHref: "#chamber",
        languages: ["বাংলা", "English"],
      },
    },
    {
      id: "services-nusrat",
      type: "services",
      enabled: true,
      data: {
        heading: "How We Can Help",
        intro: "Flexible consultation formats designed around children and their parents.",
        items: [
          { title: "Video Consultation", description: "Secure video review for fever, feeding concerns and follow-up care.", duration: "25 min", fee: "৳ 900" },
          { title: "Growth & Nutrition", description: "Growth chart review, weaning support and dietary guidance.", duration: "30 min", fee: "৳ 1,000" },
          { title: "In-Clinic Check-up", description: "Full physical examination with vaccination and development review.", duration: "30 min", fee: "৳ 1,200" },
        ],
      },
    },
    {
      id: "chamber-nusrat",
      type: "chamber",
      enabled: true,
      data: {
        heading: "Clinic & Online Hours",
        intro: "Select a format that suits your family. Online slots are confirmed via WhatsApp.",
        chambers: [
          {
            name: "Online Teleconsultation",
            address: "Video call link shared after WhatsApp confirmation",
            days: "Daily",
            hours: "08:00 PM – 10:00 PM",
            phone: "+880 1911 556677",
            mapUrl: "",
            notes: "Have the child's weight, temperature and current medication list ready.",
          },
          {
            name: "Zindabazar Child Clinic",
            address: "Zindabazar, Sylhet 3100",
            days: "Saturday – Wednesday",
            hours: "10:00 AM – 01:00 PM",
            phone: "+880 1911 556677",
            mapUrl: "https://maps.google.com/?q=Zindabazar+Sylhet",
            notes: "Walk-in vaccination and routine check-ups.",
          },
        ],
        consultationFee: "৳ 900 (Online)",
        followUpFee: "৳ 600",
        appointmentNote: "Message on WhatsApp with your child's age and symptoms to reserve a slot before calling.",
      },
    },
    {
      id: "about-nusrat",
      type: "about",
      enabled: true,
      data: {
        heading: "About Dr. Nusrat",
        body: "I work closely with parents to make child healthcare less stressful and more understandable. My approach emphasizes prevention, development screening and timely, measured treatment.\n\nOnline consultations complement — never replace — emergency care, and I am always clear when an in-person examination is needed.",
        education: [
          { degree: "MCPS (Pediatrics)", institution: "Bangladesh College of Physicians and Surgeons", year: "2018" },
          { degree: "DCH", institution: "Institute of Child Health, Dhaka", year: "2014" },
          { degree: "MBBS", institution: "Sylhet MAG Osmani Medical College", year: "2011" },
        ],
        experience: [
          { role: "Pediatric Consultant", institution: "Sylhet Child Care Centre", period: "2019 – Present" },
          { role: "Medical Officer, Pediatrics", institution: "Sylhet MAG Osmani Medical College Hospital", period: "2013 – 2018" },
        ],
        languages: ["বাংলা", "English"],
      },
    },
    {
      id: "contact-nusrat",
      type: "contact",
      enabled: true,
      data: {
        heading: "Reach Us",
        intro: "WhatsApp is the fastest way to confirm an appointment slot.",
        phone: "+880 1911 556677",
        email: "care@drnusratjahan.example",
        address: "Zindabazar, Sylhet 3100",
        website: "",
        whatsapp: "+880 1911 556677",
        hours: "Saturday – Thursday, 09:00 AM – 10:00 PM",
        emergencyNote: "If a child has difficulty breathing, persistent high fever, dehydration or is unresponsive, seek emergency care immediately.",
      },
    },
  ],
};

const PRESETS: Record<TemplateId, LegacyPreset> = {
  "classic-clinic": CLASSIC_CLINIC,
  "specialist-editorial": SPECIALIST_EDITORIAL,
  "modern-telehealth": MODERN_TELEHEALTH,
};

export function getTemplateContent(templateId: TemplateId): SiteContent {
  return normalizeSiteContent(structuredClone(PRESETS[templateId]));
}

export function createSiteContent(
  templateId: TemplateId,
  overrides?: { slug?: string; title?: string },
): SiteContent {
  const content = getTemplateContent(templateId);
  if (overrides?.slug) content.slug = overrides.slug;
  if (overrides?.title) content.title = overrides.title;
  return content;
}
