import { PageLink } from "@/components/PageLink";

type HeaderProps = { open: boolean; onToggle: () => void; onHome?: () => void; ink?: "light" | "dark" };

export function Header({ open, onToggle, onHome, ink = "light" }: HeaderProps) {
  return (
    <header>
      <div className="name">
        {onHome ? (
          <h1 data-slot data-ink={ink}>
            <a
              href="#top"
              className="roll"
              onClick={(event) => {
                event.preventDefault();
                onHome();
              }}
            >
              <span>Stephen Barrington</span>
            </a>
          </h1>
        ) : (
          <p data-slot data-ink={ink}>
            <PageLink href="/" tone="ink" className="roll">
              <span>Stephen Barrington</span>
            </PageLink>
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="menu"
        data-slot
        data-ink={ink}
        className="menu-mark"
      >
        <span />
        <span />
      </button>
    </header>
  );
}
