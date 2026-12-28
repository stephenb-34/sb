import { type RefObject, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";

export function useInView(target: RefObject<Element | null>, rootMargin: string) {
  const [inView, setInView] = useState(false);

  useMountEffect(() => {
    if (!target.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    observer.observe(target.current);
    return () => observer.disconnect();
  });

  return inView;
}
