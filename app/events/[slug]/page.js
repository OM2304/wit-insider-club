import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import SiteHeader from "../../../components/SiteHeader";
import SiteFooter from "../../../components/SiteFooter";
import CopyLinkButton from "../../../components/CopyLinkButton";
import { MediaPlayer } from "../../../components/Media";
import { getEventById, listCollection } from "../../../lib/db";
import { eventSlug, parseEventId, sortEventsByDateDesc } from "../../../lib/events";
import { webUrl } from "../../../lib/media";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const id = parseEventId(slug);
  if (id === null) {
    return { title: "Event not found · WIT Insider Club" };
  }
  let event;
  try {
    event = await getEventById(id);
  } catch {
    return { title: "Event · WIT Insider Club" };
  }
  if (!event) {
    return { title: "Event not found · WIT Insider Club" };
  }
  const cover = webUrl(event.cover_url, true);
  const openGraph = {
    title: event.title,
    description: event.summary || undefined,
    ...(cover ? { images: [cover] } : {}),
  };
  return {
    title: `${event.title} · WIT Insider Club`,
    description: event.summary || undefined,
    openGraph,
  };
}

export default async function EventDetailPage({ params }) {
  await connection();
  const { slug } = await params;
  const id = parseEventId(slug);
  if (id === null) notFound();

  let event;
  let allEvents = [];
  let dbFailed = false;
  try {
    [event, allEvents] = await Promise.all([
      getEventById(id),
      listCollection("events"),
    ]);
  } catch {
    dbFailed = true;
  }

  if (dbFailed) {
    return (
      <>
        <SiteHeader variant="page" active="events" />
        <main className="subpage-main events-surface">
          <div className="subpage-shell event-detail-shell">
            <Link href="/events" className="event-detail-back">
              <span aria-hidden="true">←</span> Back to Events
            </Link>
            <p className="subpage-empty is-paper event-detail-error" role="status">
              This event recap is temporarily unavailable.{" "}
              <a href={`/events/${slug}`}>Try again</a>
            </p>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  if (!event) notFound();

  const orderedEvents = sortEventsByDateDesc(allEvents);
  const currentIndex = orderedEvents.findIndex((item) => item.id === event.id);
  const newerEvent = currentIndex > 0 ? orderedEvents[currentIndex - 1] : null;
  const olderEvent = currentIndex >= 0 && currentIndex < orderedEvents.length - 1 ? orderedEvents[currentIndex + 1] : null;

  return (
    <>
      <SiteHeader variant="page" active="events" />
      <main className="subpage-main events-surface">
        <article className="subpage-shell event-detail-shell">
          <Link href="/events" className="event-detail-back">
            <span aria-hidden="true">←</span> Back to Events
          </Link>

          <header className="event-detail-head">
            {event.event_date && <p className="event-detail-date">{event.event_date}</p>}
            <h1>{event.title}</h1>
            {event.summary && <p className="event-detail-lead">{event.summary}</p>}
          </header>

          {event.video_url ? (
            <div className="event-detail-media">
              <MediaPlayer type="video" src={event.video_url} title={event.title} poster={event.cover_url} />
            </div>
          ) : (
            event.cover_url && (
              <div className="event-detail-media">
                <MediaPlayer type="image" src={event.cover_url} title={event.title} className="event-detail-image" />
              </div>
            )
          )}

          {event.blog_content && (
            <div className="event-detail-body">{event.blog_content}</div>
          )}

          <div className="event-detail-actions">
            <CopyLinkButton />
            <Link href="/events" className="event-detail-back">
              <span aria-hidden="true">←</span> Back to Events
            </Link>
          </div>

          {(newerEvent || olderEvent) && (
            <nav className="event-pager" aria-label="Adjacent events">
              {newerEvent ? (
                <Link href={`/events/${eventSlug(newerEvent)}`} className="event-pager-link">
                  <span className="event-pager-label">
                    <span aria-hidden="true">←</span> Newer event
                  </span>
                  <strong>{newerEvent.title}</strong>
                </Link>
              ) : (
                <span className="event-pager-spacer" aria-hidden="true" />
              )}
              {olderEvent && (
                <Link href={`/events/${eventSlug(olderEvent)}`} className="event-pager-link is-next">
                  <span className="event-pager-label">
                    Older event <span aria-hidden="true">→</span>
                  </span>
                  <strong>{olderEvent.title}</strong>
                </Link>
              )}
            </nav>
          )}
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
