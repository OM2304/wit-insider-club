import Link from "next/link";
import { CLUB_INSTAGRAM } from "../lib/media";

const pillars = [
  {
    name: "Art & Visuals",
    text: "Sketchbook pages, photo walks, and posters pulled from the studio wall — a home for what catches your eye.",
    href: "/archive?genre=painting",
  },
  {
    name: "Poetry & Spoken Word",
    text: "From a line in your notes app to a verse at the open mic. Marathi, English, finished or still rough.",
    href: "/archive?genre=poetry",
  },
  {
    name: "Student Culture & Gatherings",
    text: "The last-minute plans, sketch swaps, and after-class sessions that rarely make the official calendar.",
    href: "/events",
  },
];

export default function Intro() {
  return (
    <section id="intro" aria-labelledby="about-heading" tabIndex={-1} className="about-band">
      <div className="about-inner">
        <div className="about-grid">
          <div className="about-lead">
            <p className="about-eyebrow">About us</p>
            <h2 id="about-heading">WIT Insider <em>Club</em></h2>
            <p className="about-copy">
              There’s a side of WIT you won’t find on an ID card. We’re the students making art,
              trading verses, and bringing people together after class.
            </p>
            <a
              className="about-social"
              href={CLUB_INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
            >
              @wit_insider_club <span className="out-arrow" aria-hidden="true">↗</span>
            </a>
          </div>

          <ul className="about-pillars">
            {pillars.map(({ name, text, href }) => (
              <li key={name} className="about-pillar">
                <Link href={href} className="about-pillar-link">
                  <span className="about-pillar-copy">
                    <h3>{name}</h3>
                    <p>{text}</p>
                  </span>
                  <span className="about-pillar-arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
