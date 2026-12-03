import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "About our Agra atelier",
  description: "Meet S R Creation, a clothing boutique and school and college uniform manufacturer with two Agra outlets.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="atelier-about">
        <p className="atelier-label">About Shri Radha Creation</p>
        <h1 className="atelier-display">From our atelier <em>in Agra.</em></h1>
        <p>Shri Radha Creation, also known as S R Creation, makes school and college uniforms and carries festive and everyday fashion. Our collections include lehengas, party wear, co-ord sets, jeans and handmade bandarwar.</p>
        <p>Visit us in Sanjay Place or Raja Ki Mandi to browse in person, discuss a fitting, or enquire about a bulk uniform order.</p>
        <div className="atelier-actions">
          <Link href="/#stores" className="atelier-button">Find our Agra stores</Link>
          <Link href="/support?subject=uniforms" className="atelier-text-link">Ask about custom uniforms</Link>
        </div>
        <div className="atelier-about-image">
          <Image src="/images/atelier/tailoring.webp" alt="Measuring fabric in a tailoring studio" fill sizes="(max-width: 800px) 100vw, 800px" />
        </div>
      </main>
      <Footer />
    </>
  );
}
