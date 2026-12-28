import { useRef, useState } from "react";
import { useMountEffect } from "@/hooks/useMountEffect";
import { scroll } from "@/lib/scroll";

export function useMenu() {
  const isOpen = useRef(false);
  const [open, setOpen] = useState(false);

  const turn = (next: boolean) => {
    if (next) scroll.lenis?.stop();
    else scroll.lenis?.start();
    isOpen.current = next;
    setOpen(next);
  };

  useMountEffect(() => () => {
    isOpen.current = false;
    setOpen(false);
  });

  return { open, isOpen, turn };
}
