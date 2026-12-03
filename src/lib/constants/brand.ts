export const BRAND = {
  name: "Shri Radha Creation",
  shortName: "S R Creation",
  handle: "@shriradhacreation0907",
  instagramUrl: "https://www.instagram.com/shriradhacreation0907/",
  tagline: "Manufacturer of College & School Uniforms, Casual Dresses, Lehengas & Party Wear",
  outlets: [
    {
      name: "Sanjay Place Outlet",
      address: "Sanjay Place, Agra, Uttar Pradesh",
    },
    {
      name: "Raja Ki Mandi Outlet",
      address: "TRUPRINT, 29/08, Raja Ki Mandi, Agra, Uttar Pradesh",
    },
  ],
  colors: {
    black: "#14060A",
    darkBlue: "#2B0B16",
    lightBlue: "#F59E0B",
    white: "#FFFFFF",
    lightBg: "#FDFBF7",
    muted: "#D6B8C0",
    border: "#4A1828",
  },
  markets: {
    IN: {
      code: "IN",
      name: "India",
      currency: "INR",
      symbol: "₹",
      phoneCode: "+91",
    },
    GB: {
      code: "GB",
      name: "United Kingdom",
      currency: "GBP",
      symbol: "£",
      phoneCode: "+44",
    },
  },
  defaultCurrency: "INR",
} as const;

export type SupportedMarket = keyof typeof BRAND.markets;
export type SupportedCurrency = "INR" | "GBP";
