import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saved delivery addresses",
  robots: { index: false, follow: false },
  icons: { icon: "/favicons/addresses.svg" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
