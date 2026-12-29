import { contact } from "@/lib/work";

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
          <span>Fashion styling and art direction across campaigns, publications, and talent.</span>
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
          <span>Photography © the credited photographers</span>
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
