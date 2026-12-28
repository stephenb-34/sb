"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Lenis from "lenis";
import { scroll } from "@/lib/scroll";

gsap.registerPlugin(useGSAP);

export function Motion({ free = false }: { free?: boolean }) {
  useGSAP(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis(free ? { lerp: 0.12 } : { virtualScroll: () => false });
      const advance = (time: number) => lenis.raf(time * 1000);
      scroll.lenis = lenis;
      gsap.ticker.add(advance);
      gsap.ticker.lagSmoothing(0);

      return () => {
        gsap.ticker.remove(advance);
        lenis.destroy();
        scroll.lenis = null;
      };
    });

    return () => media.revert();
  });

  return null;
}
