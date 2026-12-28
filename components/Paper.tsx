import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { MenuLine } from "@/components/MenuLine";

type PaperProps = {
  here: string;
  open: boolean;
  onTurn: (next: boolean) => void;
  captions?: ReactNode;
  bare?: boolean;
  children: ReactNode;
};

export function Paper({ here, open, onTurn, captions, bare = false, children }: PaperProps) {
  return (
    <div
      className="paper"
      data-ready
      data-menu={open}
      data-bare={bare}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.preventDefault();
        onTurn(false);
      }}
    >
      <Header open={open} onToggle={() => onTurn(!open)} ink={bare ? "light" : "dark"} />
      <div className="paper-line">
        <div aria-hidden className="veil" data-open={open} onClick={() => onTurn(false)} />
        <MenuLine open={open} here={here} onStay={() => onTurn(false)} />
        {captions}
      </div>
      <main inert={open}>{children}</main>
    </div>
  );
}
