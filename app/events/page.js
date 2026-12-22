import Link from "next/link";
import { connection } from "next/server";
import SiteHeader from "../../components/SiteHeader";
import EventStories from "../../components/EventStories";
import SiteFooter from "../../components/SiteFooter";
import { listCollection } from "../../lib/db";

export const metadata = { title: "Events · WIT Insider Club" };

export default async function EventsPage() {
  await connection();
  let events;
  try {
    events = await listCollection("events");
  } catch {
    events = null;
  }
  return (
    <>
      <SiteHeader variant="page" active="events" />
      <main className="subpage-main events-surface">
        <div className="subpage-shell">
          <header className="subpage-head is-paper">
            <p className="subpage-eyebrow">Events</p>
            <h1>Campus <em>events</em></h1>
            <p className="subpage-lead">Notes, photos, and short recaps from readings, sketch swaps, and after-class sessions.</p>
          </header>
          {events ? (
            <EventStories events={events} />
          ) : (
            <p className="subpage-empty is-paper" role="status">
              Events are temporarily unavailable. <Link href="/events">Try again</Link>
            </p>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
