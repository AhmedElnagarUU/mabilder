// What stands around every page of a store: the line on top, WhatsApp in the menu, the ordering help and the footer.
// Empty words mean the ready ones are shown.
import { z } from "zod";

export const noteNames = ["delivery", "payment", "questions"] as const;
export const socialNames = ["instagram", "facebook", "tiktok"] as const;
export const footerTones = ["dark", "soft", "accent"] as const;

export type NoteName = (typeof noteNames)[number];
export type SocialName = (typeof socialNames)[number];

const words = (max: number) => z.string().trim().max(max);
const noteSchema = z.object({ hidden: z.boolean(), title: words(40), text: words(120) }).strict();

// A line or link the seller can reword or take away. Saved endings from before it existed do not have it.
const lineSchema = (max: number) => z.object({ hidden: z.boolean(), text: words(max) }).strict().default({ hidden: false, text: "" });

export const storeEndingSchema = z
  .object({
    // Without words of the seller: the delivery price and how to pay.
    top: lineSchema(80),
    // The WhatsApp link in the menu.
    menu: lineSchema(40),
    notes: z.object({ hidden: z.boolean(), delivery: noteSchema, payment: noteSchema, questions: noteSchema }).strict(),
    footer: z
      .object({
        tone: z.enum(footerTones),
        about: words(300),
        groups: z.boolean(),
        help: z.boolean(),
        // The WhatsApp link in the ordering help.
        whatsapp: lineSchema(40),
        address: words(160),
        hours: words(120),
        // As the seller typed it: a name or a link. socialUrl reads it.
        instagram: words(200),
        facebook: words(200),
        tiktok: words(200),
      })
      .strict(),
  })
  .strict();

export type StoreEnding = z.infer<typeof storeEndingSchema>;

const note = () => ({ hidden: false, title: "", text: "" });

const line = () => ({ hidden: false, text: "" });

export const readyEnding: StoreEnding = {
  top: line(),
  menu: line(),
  notes: { hidden: false, delivery: note(), payment: note(), questions: note() },
  footer: { tone: "dark", about: "", groups: true, help: true, whatsapp: line(), address: "", hours: "", instagram: "", facebook: "", tiktok: "" },
};

// Stores saved before this existed, and anything no longer understood, show the ready ending.
export function toEnding(saved: unknown): StoreEnding {
  return storeEndingSchema.safeParse(saved).data ?? readyEnding;
}

const socials: Record<SocialName, { hosts: string[]; profile: (name: string) => string }> = {
  instagram: { hosts: ["instagram.com"], profile: (name) => `https://www.instagram.com/${name}` },
  facebook: { hosts: ["facebook.com", "fb.com", "fb.me"], profile: (name) => `https://www.facebook.com/${name}` },
  tiktok: { hosts: ["tiktok.com"], profile: (name) => `https://www.tiktok.com/@${name}` },
};

// "@name", "name", or a link to that very site, with or without https. Anything else is no link.
export function socialUrl(network: SocialName, typed: string): string | null {
  const text = typed.trim();
  const { hosts, profile } = socials[network];
  const isHost = (host: string) => hosts.some((name) => host === name || host.endsWith(`.${name}`));

  if (!text.includes("/")) {
    return /^@?[\w.]{1,50}$/.test(text) && !isHost(text.toLowerCase()) ? profile(text.replace("@", "")) : null;
  }

  const link = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  // Not URL.parse: phones a few years old do not have it.
  const address = URL.canParse(link) ? new URL(link) : null;

  if (!address || !isHost(address.hostname) || address.pathname === "/") {
    return null;
  }

  address.protocol = "https:";
  return address.href;
}
