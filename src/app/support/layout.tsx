import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & uniform enquiries",
  description: "Contact Shri Radha Creation about bulk school and college uniforms, fittings, products or online orders.",
  alternates: { canonical: "/support" },
};

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return children;
}
