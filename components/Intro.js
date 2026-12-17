const pillars = [
  {
    index: "01",
    name: "Art & Visuals",
    text: "Sketchbook pages, photo walks, and posters pulled from the studio wall. A place to share what catches your eye.",
  },
  {
    index: "02",
    name: "Poetry & Spoken Word",
    text: "From a line in your notes app to a verse at the open mic. Bring the words you’ve been holding onto.",
  },
  {
    index: "03",
    name: "Unofficial Events & Student Culture",
    text: "The last-minute plans, campus rituals, and after-class gatherings that rarely make the official calendar.",
  },
];

export default function Intro() {
  return (
    <section id="intro" aria-labelledby="club-heading" tabIndex={-1} className="club-intro">
      <div className="club-content mx-auto">
        <div className="club-eyebrow">
          <span>BROADSHEET NO. 01 // MANIFESTO</span>
          <span>WIT CAMPUS PRESS</span>
        </div>
        <div className="club-lead zine-reveal">
          <h2 id="club-heading">WIT Insider <em>Club</em></h2>
          <div className="club-copy">
            <p>There’s a side of WIT you won’t find on an ID card. We’re the students making art, trading verses, and bringing people together after class.</p>
            <a
              className="club-social"
              href="https://www.instagram.com/wit_insider_club/"
              target="_blank"
              rel="noopener noreferrer"
            >
              @wit_insider_club <span className="out-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <ul className="pillar-list">
          {pillars.map(({ index, name, text }) => (
            <li key={name} className="zine-reveal">
              <span className="pillar-index" aria-hidden="true">{index}</span>
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
