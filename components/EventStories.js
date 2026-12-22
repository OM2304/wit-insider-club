import Link from "next/link";
import { Picture } from "./Media";
import { eventSlug } from "../lib/events";

export default function EventStories({ events }) {
  return (
    <section className="events-band" aria-label="Campus events">
      {events.length ? (
        <ul className="event-list">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                href={`/events/${eventSlug(event)}`}
                className="event-row"
                aria-label={`Read recap: ${event.title}`}
              >
                <span className="event-date-col">{event.event_date}</span>
                <span className="event-thumb">
                  <Picture src={event.cover_url} fallback="WiT" />
                </span>
                <span className="event-info">
                  <strong>{event.title}</strong>
                  <span className="event-summary">{event.summary}</span>
                  <span className="event-read">
                    Read recap{event.video_url ? " & watch clip" : ""} <span aria-hidden="true">→</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="subpage-empty is-paper">Event recaps will appear here.</p>
      )}
    </section>
  );
}
