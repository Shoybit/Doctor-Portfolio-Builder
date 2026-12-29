import {
  CANVAS_DESKTOP_WIDTH,
  CANVAS_MOBILE_WIDTH,
  DEFAULT_PAGE_STYLE,
  type CanvasElement,
  type CanvasElementType,
  type ElementLayout,
  type ElementStyle,
  type PageStyle,
  type SiteContent,
} from "@/lib/schema";
import { TEMPLATE_META } from "@/lib/templates";

let counter = 0;

export function createElementId(type: CanvasElementType): string {
  counter += 1;
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${type}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${type}-${Date.now().toString(36)}-${counter}`;
}

const BASE_STYLE: ElementStyle = {
  fill: "transparent",
  textColor: "#0f172a",
  fontSize: 16,
  fontWeight: "400",
  fontFamily: "inherit",
  textAlign: "left",
  borderRadius: 0,
  borderColor: "#e7e5e4",
  shadow: false,
  padding: 0,
  opacity: 1,
};

function layout(
  desktop: [number, number, number, number, number],
  mobile: [number, number, number, number, number],
): { desktop: ElementLayout; mobile: ElementLayout } {
  return {
    desktop: {
      x: desktop[0], y: desktop[1], width: desktop[2], height: desktop[3],
      zIndex: desktop[4], hidden: false, locked: false,
    },
    mobile: {
      x: mobile[0], y: mobile[1], width: mobile[2], height: mobile[3],
      zIndex: mobile[4], hidden: false, locked: false,
    },
  };
}

export function createDefaultCanvasElement(
  type: CanvasElementType,
  existing: CanvasElement[] = [],
): CanvasElement {
  const id = createElementId(type);
  const offset = existing.length * 24;
  const zIndex = Math.min(
    200,
    existing.reduce((max, el) => Math.max(max, el.layout.desktop.zIndex), 0) + 1,
  );

  const common = {
    id,
    name: "",
    style: { ...BASE_STYLE },
  };

  switch (type) {
    case "heading":
      return {
        ...common,
        type,
        layout: layout([80, 160 + offset, 680, 72, zIndex], [12, 90 + offset, 351, 56, zIndex]),
        style: { ...BASE_STYLE, fontSize: 44, fontWeight: "600" },
        content: { text: "Dr. Your Name", level: "h1" },
      };
    case "text":
      return {
        ...common,
        type,
        layout: layout([80, 260 + offset, 560, 160, zIndex], [12, 170 + offset, 351, 140, zIndex]),
        style: { ...BASE_STYLE, fontSize: 17 },
        content: {
          text: "Write a short, calm introduction to your clinical practice.",
          format: "paragraph",
          level: "h2",
        },
      };
    case "box":
      return {
        ...common,
        type,
        layout: layout([120, 180, 400, 280, zIndex], [12, 120, 351, 260, zIndex]),
        style: { ...BASE_STYLE, fill: "#f0fdfa", borderColor: "#99f6e4", borderRadius: 16, padding: 24 },
        content: {
          backgroundType: "solid",
          backgroundColor: "#f0fdfa",
          gradientFrom: "#0f766e",
          gradientTo: "#0b3b37",
          gradientAngle: 135,
          backgroundImageUrl: "",
          backgroundVideoUrl: "",
          backgroundVideoPoster: "",
          overlayTint: "rgba(15, 23, 42, 0.18)",
          text: "Add text inside this box.",
        },
      };
    case "hero-banner":
      return {
        ...common,
        type,
        layout: layout([80, 120, 1040, 380, zIndex], [12, 80, 351, 320, zIndex]),
        style: { ...BASE_STYLE, fill: "#0f766e", textColor: "#ffffff", fontSize: 20, borderRadius: 18, padding: 36, shadow: true },
        content: {
          backgroundType: "solid",
          backgroundColor: "#0f766e",
          gradientFrom: "#0f766e",
          gradientTo: "#0b3b37",
          gradientAngle: 135,
          backgroundImageUrl: "",
          backgroundVideoUrl: "",
          backgroundVideoPoster: "",
          overlayTint: "rgba(15, 23, 42, 0.18)",
          heading: "Your Heading",
          subtext: "Add a short introduction here.",
          ctaLabel: "",
          ctaHref: "",
        },
      };
    case "video-banner":
      return {
        ...common,
        type,
        layout: layout([120, 160, 960, 400, zIndex], [12, 100, 351, 300, zIndex]),
        style: { ...BASE_STYLE, fill: "#0f172a", textColor: "#ffffff", fontSize: 20, borderRadius: 18, padding: 32, shadow: true },
        content: {
          videoUrl: "",
          posterUrl: "",
          overlayTint: "rgba(15, 23, 42, 0.32)",
          heading: "Your video heading",
          subtext: "",
          ctaLabel: "",
          ctaHref: "",
          showControls: true,
          muted: true,
        },
      };
    case "doctor-card":
      return {
        ...common,
        type,
        layout: layout([700, 140 + offset, 420, 420, zIndex], [12, 40 + offset, 351, 360, zIndex]),
        style: { ...BASE_STYLE, fill: "#ffffff", borderRadius: 16, borderColor: "#e7e5e4", shadow: true, padding: 24 },
        content: {
          name: "Dr. Your Name",
          credentials: "MBBS, FCPS",
          degrees: "MBBS, FCPS",
          specialty: "Specialty",
          bmdcNumber: "",
          bmdcRegNo: "",
          tagline: "",
          bio: "",
          experience: "",
          showBmdc: true,
          showExperience: true,
          showLanguages: true,
          photoUrl: "",
          languages: ["বাংলা", "English"],
        },
      };
    case "image":
      return {
        ...common,
        type,
        layout: layout([700, 580 + offset, 420, 280, zIndex], [12, 420 + offset, 351, 220, zIndex]),
        style: { ...BASE_STYLE, borderRadius: 12 },
        content: { src: "", alt: "Clinical portrait", fit: "cover" },
      };
    case "button":
      return {
        ...common,
        type,
        layout: layout([80, 440 + offset, 240, 52, zIndex], [12, 330 + offset, 200, 48, zIndex]),
        style: { ...BASE_STYLE, fill: "#0f766e", textColor: "#ffffff", fontSize: 15, fontWeight: "600", borderRadius: 10, textAlign: "center" },
        content: { label: "Book a Consultation", href: "#contact", variant: "solid", showIcon: false },
      };
    case "chamber-box":
      return {
        ...common,
        type,
        layout: layout([80, 540 + offset, 540, 280, zIndex], [12, 430 + offset, 351, 260, zIndex]),
        style: { ...BASE_STYLE, fill: "#ffffff", borderRadius: 14, borderColor: "#e7e5e4", padding: 24 },
        content: {
          heading: "Chamber & Consultation Hours",
          address: "",
          days: "Sunday – Thursday",
          hours: "05:00 PM – 09:00 PM",
          phone: "",
          fee: "",
          note: "",
          mapUrl: "",
          chambers: [],
        },
      };
    case "divider":
      return {
        ...common,
        type,
        layout: layout([80, 880 + offset, 1040, 12, zIndex], [12, 720 + offset, 351, 10, zIndex]),
        style: { ...BASE_STYLE, borderColor: "#e7e5e4" },
        content: {},
      };
  }
}

/** Seeds a free-form canvas from the doctor's existing sections content (one-click upgrade). */
export function createCanvasFromContent(draft: SiteContent): {
  elements: CanvasElement[];
  pageStyle: PageStyle;
} {
  const hero = draft.sections.find((section) => section.type === "hero");
  const chamber = draft.sections.find((section) => section.type === "chamber");
  const meta = TEMPLATE_META.find((item) => item.id === draft.templateId);

  const pageStyle: PageStyle = {
    ...DEFAULT_PAGE_STYLE,
    accentColor: meta?.accent ?? "#0d9488",
    fontFamily: draft.templateId === "specialist-editorial" ? "editorial" : "jakarta",
  };

  const elements: CanvasElement[] = [];
  const push = (type: CanvasElementType) => {
    const element = createDefaultCanvasElement(type, elements);
    elements.push(element);
    return element;
  };

  push("doctor-card");
  const heading = push("heading");
  const text = push("text");
  const box = push("chamber-box");
  const button = push("button");

  if (hero?.type === "hero") {
    const card = elements[0];
    if (card.type === "doctor-card") {
      card.content = {
        name: hero.data.doctorName,
        credentials: hero.data.credentials,
        degrees: hero.data.credentials,
        specialty: hero.data.specialty,
        bmdcNumber: hero.data.bmdcNumber,
        bmdcRegNo: hero.data.bmdcNumber,
        tagline: hero.data.tagline,
        bio: hero.data.bio,
        experience: "",
        showBmdc: true,
        showExperience: true,
        showLanguages: true,
        photoUrl: hero.data.photoUrl.startsWith("https://res.cloudinary.com/")
          ? hero.data.photoUrl
          : "",
        languages: hero.data.languages,
      };
    }
    if (heading.type === "heading") {
      heading.content = { text: hero.data.tagline || hero.data.specialty, level: "h1" };
      heading.style = { ...heading.style, fontSize: 42, fontWeight: "500" };
    }
    if (text.type === "text") {
      text.content = {
        text: hero.data.bio || hero.data.tagline,
        format: "paragraph",
        level: "h2",
      };
    }
    if (button.type === "button") {
      button.content = {
        label: hero.data.ctaLabel || "View Chamber Hours",
        href: hero.data.ctaHref || "#chamber",
        variant: "solid",
        showIcon: false,
      };
    }
  }

  if (chamber?.type === "chamber" && box.type === "chamber-box") {
    const first = chamber.data.chambers[0];
    box.content = {
      heading: chamber.data.heading,
      address: first?.address ?? "",
      days: first?.days ?? "",
      hours: first?.hours ?? "",
      phone: first?.phone ?? "",
      fee: chamber.data.consultationFee,
      note: chamber.data.appointmentNote,
      mapUrl: first?.mapUrl ?? "",
      chambers: chamber.data.chambers.map((item) => ({
        name: item.name,
        address: item.address,
        days: item.days,
        hours: item.hours,
        fee: chamber.data.consultationFee,
        phone: item.phone,
        note: item.notes,
        mapUrl: item.mapUrl,
      })),
    };
  }

  // Tidy initial flow so elements do not overlap on first upgrade.
  const positions: Array<[CanvasElementType, [number, number, number, number, number], [number, number, number, number, number]]> = [
    ["doctor-card", [700, 90, 420, 460, 3], [12, 24, 351, 380, 3]],
    ["heading", [80, 110, 580, 160, 4], [12, 430, 351, 96, 4]],
    ["text", [80, 300, 580, 180, 2], [12, 540, 351, 160, 2]],
    ["button", [80, 510, 240, 52, 5], [12, 720, 220, 48, 5]],
    ["chamber-box", [80, 600, 1040, 280, 2], [12, 790, 351, 280, 2]],
  ];
  positions.forEach(([type, desktop, mobile], index) => {
    const element = elements[index];
    if (element?.type !== type) return;
    element.layout.desktop = { ...element.layout.desktop, x: desktop[0], y: desktop[1], width: desktop[2], height: desktop[3], zIndex: desktop[4] };
    element.layout.mobile = { ...element.layout.mobile, x: mobile[0], y: mobile[1], width: mobile[2], height: mobile[3], zIndex: mobile[4] };
  });

  return { elements, pageStyle };
}

/** Converts absolute desktop coordinates into a clean, non-overlapping 375px vertical flow. */
export function autoLayoutMobile(elements: CanvasElement[]): CanvasElement[] {
  const innerWidth = CANVAS_MOBILE_WIDTH - 24;
  const scaleX = innerWidth / (CANVAS_DESKTOP_WIDTH - 160);
  let cursorY = 24;

  return [...elements]
    .sort((a, b) => a.layout.desktop.y - b.layout.desktop.y)
    .map((element) => {
      const desktop = element.layout.desktop;
      const isDivider = element.type === "divider";
      const height = isDivider
        ? 10
        : Math.max(48, Math.min(460, Math.round(desktop.height * 0.65)));
      const next: CanvasElement = {
        ...element,
        style: {
          ...element.style,
          fontSize: Math.max(12, Math.min(48, Math.round(element.style.fontSize * 0.72))),
        },
        layout: {
          ...element.layout,
          mobile: {
            ...element.layout.mobile,
            x: 12,
            y: cursorY,
            width: isDivider
              ? innerWidth
              : Math.max(140, Math.min(innerWidth, Math.round(desktop.width * scaleX))),
            height,
            zIndex: desktop.zIndex,
          },
        },
      };
      cursorY += height + 20;
      return next;
    });
}
