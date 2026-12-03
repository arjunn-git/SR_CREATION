"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function AtelierMotion({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!main.current) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const sections = gsap.utils.toArray<HTMLElement>("[data-atelier-reveal]", main.current);
      for (const section of sections) {
        gsap.from(section, {
          y: 26,
          opacity: 0.6,
          duration: 0.85,
          ease: "power2.out",
          scrollTrigger: { trigger: section, start: "top 92%", once: true },
        });
      }

      gsap.to("[data-atelier-progress]", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: main.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
    }, main.current);

    media.add("(min-width: 761px) and (prefers-reduced-motion: no-preference)", () => {
      const hero = main.current?.querySelector(".atelier-hero");
      if (!hero) return;

      gsap.to("[data-atelier-parallax]", {
        yPercent: -6,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
      });
    }, main.current);

    return () => media.revert();
  }, []);

  return (
    <main ref={main} id="main-content" className="atelier-home">
      <div className="atelier-progress" data-atelier-progress aria-hidden="true" />
      {children}
    </main>
  );
}
