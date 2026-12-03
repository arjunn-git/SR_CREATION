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
    black: "#080B10",
    darkBlue: "#102A43",
    lightBlue: "#7DD3FC",
    white: "#FFFFFF",
    lightBg: "#F4F8FC",
    muted: "#9CAFC3",
    border: "#243447",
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
