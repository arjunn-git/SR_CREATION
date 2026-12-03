"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function GsapHomeWrapper({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Hero staggered editorial entrance
      gsap.from(".gsap-hero-stagger", {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
      });

      // 2. Seamless infinite marquee ribbon
      gsap.to(".gsap-marquee-track", {
        xPercent: -50,
        duration: 28,
        ease: "none",
        repeat: -1,
      });

      // 3. Scroll-triggered category & product cards
      const cards = gsap.utils.toArray<HTMLElement>(".gsap-scroll-card");
      if (cards.length > 0) {
        gsap.from(cards, {
          y: 48,
          opacity: 0,
          scale: 0.96,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".gsap-cards-grid",
            start: "top 82%",
            once: true,
          },
        });
      }

      // 4. Agra outlets & atelier section reveal
      const outlets = gsap.utils.toArray<HTMLElement>(".gsap-outlet-card");
      if (outlets.length > 0) {
        gsap.from(outlets, {
          y: 40,
          opacity: 0,
          duration: 0.85,
          stagger: 0.15,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: ".gsap-outlets-section",
            start: "top 85%",
            once: true,
          },
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return <div ref={containerRef}>{children}</div>;
}

const MARQUEE_ITEMS = [
  "College Uniforms",
  "School Uniforms",
  "Bridal & Festive Lehengas",
  "Co-ord Sets",
  "Jeans & Bottomwear",
  "Party Wear Kurtis",
  "Handmade 3ft Bandarwar",
  "Custom Bulk Tailoring",
  "Sanjay Place, Agra",
  "Raja Ki Mandi, Agra",
];

export function GsapMarqueeRibbon() {
  return (
    <div className="w-full overflow-hidden border-y border-[#E8E0D5] bg-[#FFFFFF]/80 py-3.5 select-none">
      <div className="gsap-marquee-track flex w-max items-center gap-8 whitespace-nowrap">
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
          <div key={idx} className="flex items-center gap-8">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#7C1D32]">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#6B5B5E]/50" />
          </div>
        ))}
      </div>
    </div>
  );
}
