import type Lenis from "lenis";

export const scroll: { lenis: Lenis | null } = { lenis: null };

export function scrollPosition() {
  return scroll.lenis?.animatedScroll ?? window.scrollY;
}

export function scrollToTop() {
  if (scroll.lenis) scroll.lenis.scrollTo(0, { duration: 1.4 });
  else window.scrollTo(0, 0);
}
