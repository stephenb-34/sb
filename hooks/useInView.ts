import { type RefObject, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";

export function useInView(target: RefObject<Element | null>, rootMargin: string, initial = false) {
  const [inView, setInView] = useState(initial);

  useMountEffect(() => {
    if (!target.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    observer.observe(target.current);
    return () => observer.disconnect();
  });

  return inView;
}
