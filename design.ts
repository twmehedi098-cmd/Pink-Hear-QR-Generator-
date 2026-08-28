export type ContentType = "url" | "text" | "email" | "phone" | "sms" | "wifi" | "vcard" | "event";
export type ContentValues = Record<string, string>;

export type DotType = "square" | "dots" | "rounded" | "extra-rounded" | "classy" | "classy-rounded";
export type CornerSquareType = "square" | "dot" | "extra-rounded";
export type CornerDotType = "square" | "dot";
export type FrameStyle = "none" | "rounded" | "badge" | "circle";
export type ShapeMask = "none" | "heart";

export type QrDesign = {
  type: ContentType;
  values: ContentValues;
  fgColor: string;
  bgColor: string;
  transparentBg: boolean;
  useGradient: boolean;
  gradientColor: string;
  gradientRotation: number;
  gradientType: "linear" | "radial";
  dotType: DotType;
  cornerSquareType: CornerSquareType;
  cornerSquareColor: string;
  cornerDotType: CornerDotType;
  cornerDotColor: string;
  margin: number;
  errorCorrection: "L" | "M" | "Q" | "H";
  logo: string | null;
  logoSize: number;
  logoMargin: number;
  hideBackgroundDots: boolean;
  shapeMask: ShapeMask;
  frame: FrameStyle;
  frameColor: string;
  frameCaption: string;
  size: number;
};

export const defaultDesign: QrDesign = {
  type: "url",
  values: { url: "https://example.com" },
  fgColor: "#161615",
  bgColor: "#F4F0E4",
  transparentBg: false,
  useGradient: false,
  gradientColor: "#7A2E1D",
  gradientRotation: 0,
  gradientType: "linear",
  dotType: "rounded",
  cornerSquareType: "extra-rounded",
  cornerSquareColor: "#161615",
  cornerDotType: "dot",
  cornerDotColor: "#161615",
  margin: 12,
  errorCorrection: "Q",
  logo: null,
  logoSize: 0.4,
  logoMargin: 6,
  hideBackgroundDots: true,
  shapeMask: "none",
  frame: "none",
  frameColor: "#7A2E1D",
  frameCaption: "SCAN ME",
  size: 320,
};

export const contentTypes: {
  id: ContentType;
  label: string;
  hint: string;
  fields: { key: string; label: string; placeholder: string; multiline?: boolean }[];
}[] = [
  {
    id: "url",
    label: "URL",
    hint: "Website or link",
    fields: [{ key: "url", label: "Website or link", placeholder: "https://example.com" }],
  },
  {
    id: "text",
    label: "Text",
    hint: "Plain text",
    fields: [{ key: "text", label: "Text", placeholder: "Anything you want to encode", multiline: true }],
  },
  {
    id: "email",
    label: "Email",
    hint: "Pre-filled email",
    fields: [
      { key: "email", label: "Email address", placeholder: "hello@example.com" },
      { key: "subject", label: "Subject", placeholder: "Hello there" },
      { key: "body", label: "Message", placeholder: "Write your message", multiline: true },
    ],
  },
  {
    id: "phone",
    label: "Phone",
    hint: "Call a number",
    fields: [{ key: "phone", label: "Phone number", placeholder: "+1 555 000 1234" }],
  },
  {
    id: "sms",
    label: "SMS",
    hint: "Pre-filled text message",
    fields: [
      { key: "phone", label: "Phone number", placeholder: "+1 555 000 1234" },
      { key: "message", label: "Message", placeholder: "Your message", multiline: true },
    ],
  },
  {
    id: "wifi",
    label: "WiFi",
    hint: "Join a network",
    fields: [
      { key: "ssid", label: "Network name (SSID)", placeholder: "MyNetwork" },
      { key: "password", label: "Password", placeholder: "••••••••" },
      { key: "encryption", label: "Security (WPA / WEP / nopass)", placeholder: "WPA" },
    ],
  },
  {
    id: "vcard",
    label: "vCard",
    hint: "Contact card",
    fields: [
      { key: "firstName", label: "First name", placeholder: "Mehedi" },
      { key: "lastName", label: "Last name", placeholder: "Hasan" },
      { key: "org", label: "Company", placeholder: "Optional" },
      { key: "title", label: "Job title", placeholder: "Optional" },
      { key: "phone", label: "Phone", placeholder: "+1 555 000 1234" },
      { key: "email", label: "Email", placeholder: "you@example.com" },
      { key: "website", label: "Website", placeholder: "https://example.com" },
      { key: "address", label: "Address", placeholder: "Optional" },
    ],
  },
  {
    id: "event",
    label: "Event",
    hint: "Calendar invite",
    fields: [
      { key: "title", label: "Event title", placeholder: "Product launch" },
      { key: "location", label: "Location", placeholder: "Dhaka, Bangladesh" },
      { key: "start", label: "Start (YYYY-MM-DD HH:MM)", placeholder: "2026-09-01 18:00" },
      { key: "end", label: "End (YYYY-MM-DD HH:MM)", placeholder: "2026-09-01 20:00" },
    ],
  },
];

const esc = (s: string) => (s ?? "").replace(/([\\;,:"])/g, "\\$1");

function toIcsDate(v: string) {
  const cleaned = (v || "").trim().replace(" ", "T");
  const d = new Date(cleaned);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

export function buildPayload(type: ContentType, values: ContentValues): string {
  const v = (k: string) => (values[k] ?? "").trim();
  switch (type) {
    case "url":
      return v("url");
    case "text":
      return values["text"] || "";
    case "email": {
      if (!v("email")) return "";
      const q = new URLSearchParams();
      if (v("subject")) q.set("subject", v("subject"));
      if (v("body")) q.set("body", v("body"));
      const qs = q.toString();
      return `mailto:${v("email")}${qs ? `?${qs}` : ""}`;
    }
    case "phone":
      return v("phone") ? `tel:${v("phone").replace(/\s+/g, "")}` : "";
    case "sms":
      return v("phone") ? `SMSTO:${v("phone").replace(/\s+/g, "")}:${v("message")}` : "";
    case "wifi": {
      if (!v("ssid")) return "";
      const enc = (v("encryption") || "WPA").toUpperCase();
      const mode = enc.startsWith("N") ? "nopass" : enc.startsWith("WEP") ? "WEP" : "WPA";
      return `WIFI:T:${mode};S:${esc(v("ssid"))};${mode === "nopass" ? "" : `P:${esc(v("password"))};`}H:false;;`;
    }
    case "vcard": {
      if (!v("firstName") && !v("lastName") && !v("email")) return "";
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${v("lastName")};${v("firstName")};;;`,
        `FN:${[v("firstName"), v("lastName")].filter(Boolean).join(" ")}`,
        v("org") ? `ORG:${v("org")}` : "",
        v("title") ? `TITLE:${v("title")}` : "",
        v("phone") ? `TEL;TYPE=CELL:${v("phone")}` : "",
        v("email") ? `EMAIL:${v("email")}` : "",
        v("website") ? `URL:${v("website")}` : "",
        v("address") ? `ADR;TYPE=WORK:;;${v("address")}` : "",
        "END:VCARD",
      ]
        .filter(Boolean)
        .join("\n");
    }
    case "event": {
      if (!v("title")) return "";
      return [
        "BEGIN:VEVENT",
        `SUMMARY:${v("title")}`,
        v("location") ? `LOCATION:${v("location")}` : "",
        v("start") ? `DTSTART:${toIcsDate(v("start"))}` : "",
        v("end") ? `DTEND:${toIcsDate(v("end"))}` : "",
        "END:VEVENT",
      ]
        .filter(Boolean)
        .join("\n");
    }
    default:
      return "";
  }
}

export type Template = {
  id: string;
  name: string;
  description: string;
  design: Partial<QrDesign>;
};

// Note: these are original color/style combinations, not reproductions of any
// third-party brand's logo or identity.
export const templates: Template[] = [
  {
    id: "heart",
    name: "Heart",
    description: "Romantic heart code for weddings, invites and gifts",
    design: {
      errorCorrection: "H",
      fgColor: "#e11d48",
      gradientColor: "#fb7185",
      useGradient: true,
      gradientType: "radial",
      bgColor: "#fff1f2",
      dotType: "extra-rounded",
      cornerSquareType: "extra-rounded",
      cornerDotType: "dot",
      cornerSquareColor: "#be123c",
      cornerDotColor: "#fb7185",
      frame: "rounded",
      frameColor: "#e11d48",
      frameCaption: "WITH LOVE",
      shapeMask: "heart",
      hideBackgroundDots: true,
    },
  },
  {
    id: "classic",
    name: "Classic",
    description: "Black and white, clean and simple",
    design: {
      fgColor: "#111111",
      bgColor: "#ffffff",
      dotType: "square",
      cornerSquareType: "square",
      cornerDotType: "square",
      cornerSquareColor: "#111111",
      cornerDotColor: "#111111",
      useGradient: false,
      frame: "none",
    },
  },
  {
    id: "modern-blue",
    name: "Modern Blue",
    description: "Professional blue theme",
    design: {
      fgColor: "#1d4ed8",
      bgColor: "#ffffff",
      dotType: "rounded",
      cornerSquareType: "extra-rounded",
      cornerSquareColor: "#1e3a8a",
      cornerDotColor: "#1d4ed8",
      useGradient: false,
    },
  },
  {
    id: "sunburst",
    name: "Sunburst",
    description: "Bold yellow-to-magenta gradient",
    design: {
      errorCorrection: "H",
      fgColor: "#f9ce34",
      gradientColor: "#6228d7",
      useGradient: true,
      gradientType: "linear",
      gradientRotation: 45,
      dotType: "classy-rounded",
      cornerSquareType: "extra-rounded",
      cornerSquareColor: "#ee2a7b",
      cornerDotColor: "#6228d7",
      bgColor: "#ffffff",
    },
  },
  {
    id: "professional-navy",
    name: "Professional Navy",
    description: "Crisp navy for business cards & résumés",
    design: {
      fgColor: "#0a66c2",
      bgColor: "#ffffff",
      dotType: "square",
      cornerSquareType: "square",
      cornerSquareColor: "#004182",
      cornerDotColor: "#0a66c2",
      useGradient: false,
    },
  },
  {
    id: "neon-nights",
    name: "Neon Nights",
    description: "Bold cyan-and-pink on black",
    design: {
      fgColor: "#25f4ee",
      gradientColor: "#fe2c55",
      useGradient: true,
      gradientRotation: 90,
      bgColor: "#000000",
      dotType: "classy",
      cornerSquareType: "square",
      cornerSquareColor: "#25f4ee",
      cornerDotColor: "#fe2c55",
    },
  },
  {
    id: "signal-red",
    name: "Signal Red",
    description: "Classic red and white combo",
    design: {
      fgColor: "#ff0000",
      bgColor: "#ffffff",
      dotType: "extra-rounded",
      cornerSquareType: "extra-rounded",
      cornerSquareColor: "#282828",
      cornerDotColor: "#ff0000",
      useGradient: false,
    },
  },
  {
    id: "sleek-mono",
    name: "Sleek Mono",
    description: "Sleek black and white, dotted style",
    design: {
      fgColor: "#000000",
      bgColor: "#ffffff",
      dotType: "dots",
      cornerSquareType: "dot",
      cornerDotType: "dot",
      cornerSquareColor: "#000000",
      cornerDotColor: "#000000",
      useGradient: false,
    },
  },
  {
    id: "sky-blue",
    name: "Sky Blue",
    description: "Friendly, approachable blue",
    design: {
      fgColor: "#1877f2",
      bgColor: "#ffffff",
      dotType: "rounded",
      cornerSquareType: "extra-rounded",
      cornerSquareColor: "#0b5fce",
      cornerDotColor: "#1877f2",
      useGradient: false,
    },
  },
  {
    id: "warm",
    name: "Warm Orange",
    description: "Friendly orange accent",
    design: {
      fgColor: "#ea580c",
      gradientColor: "#f59e0b",
      useGradient: true,
      gradientRotation: 30,
      bgColor: "#fff7ed",
      dotType: "extra-rounded",
      cornerSquareType: "extra-rounded",
      cornerSquareColor: "#c2410c",
      cornerDotColor: "#ea580c",
    },
  },
  {
    id: "nature",
    name: "Nature Green",
    description: "Fresh green theme",
    design: {
      fgColor: "#15803d",
      bgColor: "#f0fdf4",
      dotType: "classy-rounded",
      cornerSquareType: "extra-rounded",
      cornerSquareColor: "#14532d",
      cornerDotColor: "#15803d",
      useGradient: false,
    },
  },
  {
    id: "elegant",
    name: "Elegant Purple",
    description: "Sophisticated purple",
    design: {
      fgColor: "#6d28d9",
      gradientColor: "#a855f7",
      useGradient: true,
      gradientType: "radial",
      bgColor: "#faf5ff",
      dotType: "classy",
      cornerSquareType: "extra-rounded",
      cornerSquareColor: "#4c1d95",
      cornerDotColor: "#7c3aed",
    },
  },
  {
    id: "vibrant",
    name: "Vibrant Pink",
    description: "Bold and energetic",
    design: {
      fgColor: "#db2777",
      gradientColor: "#f97316",
      useGradient: true,
      gradientRotation: 60,
      bgColor: "#ffffff",
      dotType: "dots",
      cornerSquareType: "dot",
      cornerDotType: "dot",
      cornerSquareColor: "#db2777",
      cornerDotColor: "#f97316",
    },
  },
  {
    id: "midnight",
    name: "Midnight",
    description: "Inverted dark code that pops",
    design: {
      fgColor: "#f8fafc",
      bgColor: "#0f172a",
      dotType: "rounded",
      cornerSquareType: "extra-rounded",
      cornerSquareColor: "#38bdf8",
      cornerDotColor: "#f8fafc",
      useGradient: false,
    },
  },
  {
    id: "badge",
    name: "Scan Me Badge",
    description: "Framed code with a call to action",
    design: {
      fgColor: "#111111",
      bgColor: "#ffffff",
      dotType: "rounded",
      cornerSquareType: "extra-rounded",
      cornerSquareColor: "#7c3aed",
      cornerDotColor: "#7c3aed",
      useGradient: false,
      frame: "badge",
      frameColor: "#7c3aed",
      frameCaption: "SCAN ME",
    },
  },
  {
    id: "circle",
    name: "Circle Frame",
    description: "Round frame with soft modules",
    design: {
      fgColor: "#0f766e",
      bgColor: "#ffffff",
      dotType: "dots",
      cornerSquareType: "dot",
      cornerDotType: "dot",
      cornerSquareColor: "#0f766e",
      cornerDotColor: "#0f766e",
      frame: "circle",
      frameColor: "#0f766e",
      frameCaption: "SCAN ME",
    },
  },
  {
    id: "sunset",
    name: "Sunset",
    description: "Warm gradient with a soft frame",
    design: {
      fgColor: "#f43f5e",
      gradientColor: "#fb923c",
      useGradient: true,
      gradientRotation: 45,
      bgColor: "#fff1f2",
      dotType: "extra-rounded",
      cornerSquareType: "extra-rounded",
      cornerSquareColor: "#e11d48",
      cornerDotColor: "#fb923c",
      frame: "rounded",
      frameColor: "#f43f5e",
    },
  },
];

export function templateById(id?: string | null) {
  return templates.find((t) => t.id === id);
}
