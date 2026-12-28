"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useDeparture } from "@/components/Curtain";

type PageLinkProps = { href: string; tone: "paper" | "ink"; className?: string; children: ReactNode };

export function PageLink({ href, tone, className, children }: PageLinkProps) {
  const depart = useDeparture();
  return (
    <Link
      href={href}
      className={className}
      onNavigate={(event) => {
        event.preventDefault();
        depart({ href, tone });
      }}
    >
      {children}
    </Link>
  );
}
