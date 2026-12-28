import { PageLink } from "@/components/PageLink";
import { contact } from "@/lib/work";

const pages = [
  { href: "/", label: "Home", tone: "ink" },
  { href: "/work", label: "Work", tone: "paper" },
  { href: "/about", label: "About", tone: "paper" },
] as const;

type MenuLineProps = { open: boolean; here: string; onStay: () => void };

export function MenuLine({ open, here, onStay }: MenuLineProps) {
  return (
    <nav id="menu" aria-label="Main" className="midline menu-line" data-place={open ? "now" : "next"}>
      <ul>
        {pages.map((page) => (
          <li key={page.href} className="roll">
            <span>
              {page.href === here ? (
                <button type="button" aria-current="page" onClick={onStay} className="link">
                  {page.label}
                </button>
              ) : (
                <PageLink href={page.href} tone={page.tone} className="link">
                  {page.label}
                </PageLink>
              )}
            </span>
          </li>
        ))}
      </ul>
      <ul className="text-right">
        <li className="roll">
          <span>
            <a href={`mailto:${contact.email}`} className="link">
              {contact.email}
            </a>
          </span>
        </li>
        <li className="roll">
          <span>
            <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="link">
              Instagram
            </a>
          </span>
        </li>
      </ul>
    </nav>
  );
}
