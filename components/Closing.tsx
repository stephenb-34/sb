import { closing, contact } from "@/lib/work";

type ClosingProps = { year: number; place: "past" | "now" | "next"; onTop: () => void };

export function Closing({ year, place, onTop }: ClosingProps) {
  return (
    <footer>
      <div className="midline closing" data-place={place}>
        <p className="roll closing-mail">
          <span>
            <a href={`mailto:${contact.email}`} className="link">
              Get in touch
            </a>
          </span>
        </p>
        <p className="roll">
          <span>{closing.text}</span>
        </p>
        <p className="roll">
          <span>
            <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="link">
              Instagram
            </a>
          </span>
        </p>
      </div>
      <div className="midline legal" data-place={place}>
        <p className="roll">
          <span>© {year} Stephen Barrington</span>
        </p>
        <p className="roll legal-photography">
          <span>{closing.photographyNotice}</span>
        </p>
        <p className="roll legal-top">
          <span>
            <button type="button" onClick={onTop} className="link">
              Back to top
            </button>
          </span>
        </p>
      </div>
    </footer>
  );
}
