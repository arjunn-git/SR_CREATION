import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Secure checkout",
  robots: { index: false, follow: false },
  icons: { icon: "/favicons/checkout.svg" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
