import { storeInstagramUrl } from "./store-brand";
import { z } from "zod";

const outlet = z.object({
  name: z.string().trim().min(1).max(60),
  address: z.string().trim().min(1).max(200),
  query: z.string().trim().min(1).max(200),
});

export const storefrontSettingsSchema = z.object({
  heroTitle: z.string().trim().min(1).max(70),
  heroAccent: z.string().trim().min(1).max(70),
  introduction: z.string().trim().min(1).max(300),
  announcement: z.string().trim().max(120),
  instagramUrl: z.url({ protocol: /^https$/, hostname: /^(www\.)?instagram\.com$/ }),
  faviconUrl: z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(500)]).default(""),
  outlets: z.tuple([outlet, outlet]),
});

export type StorefrontSettings = z.infer<typeof storefrontSettingsSchema>;

export const defaultStorefrontSettings: StorefrontSettings = {
  heroTitle: "Made to wear.",
  heroAccent: "Made to celebrate.",
  introduction: "Festive lehengas, everyday styles and custom uniforms from Shri Radha Creation.",
  announcement: "School & college uniform enquiries",
  instagramUrl: storeInstagramUrl,
  faviconUrl: "",
  outlets: [
    { name: "Sanjay Place", address: "Sanjay Place, Agra, Uttar Pradesh", query: "S R Creation Sanjay Place Agra" },
    { name: "Raja Ki Mandi", address: "TRUPRINT, 29/08, Raja Ki Mandi, Agra", query: "TRUPRINT 29/08 Raja Ki Mandi Agra" },
  ],
};
