"use client";

import { useRouter } from "next/navigation";
import { createContext, type ReactNode, startTransition, useContext, useState } from "react";

type Departure = { href: string; tone: "paper" | "ink" };

const DepartureContext = createContext<(departure: Departure) => void>(() => {});

export const useDeparture = () => useContext(DepartureContext);

export function Curtain({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [departure, setDeparture] = useState<Departure | null>(null);

  const leave = () => {
    if (!departure) return;
    startTransition(() => {
      router.push(departure.href);
      setDeparture(null);
    });
  };

  return (
    <DepartureContext value={setDeparture}>
      {children}
      <div
        aria-hidden
        className="curtain"
        data-open={departure !== null}
        data-tone={departure?.tone}
        onTransitionEnd={leave}
      />
    </DepartureContext>
  );
}
