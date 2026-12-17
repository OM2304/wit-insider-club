"use client";

import { useState } from "react";
import { MediaPlayer, Picture, PreviewDialog } from "./Media";

function padTwo(n) {
  return String(n).padStart(2, "0");
}

export default function EventStories({ events }) {
  const [story, setStory] = useState(null);

  return (
    <section id="events" className="feed-section sheet-events" aria-labelledby="events-heading">
      <div className="sheet-inner">
        <div className="feed-heading">
          <div>
            <span className="sheet-kicker">BROADSHEET NO. 02 // DISPATCHES</span>
            <h2 id="events-heading">Campus <em>events</em></h2>
          </div>
          <span className="sheet-count">{padTwo(events.length)} FILED</span>
        </div>

        {events.length ? (
          <ul className="dispatch-list">
            {events.map((event, index) => (
              <li key={event.id} className="dispatch-item zine-reveal">
                <button
                  className="dispatch-strip"
                  type="button"
                  onClick={() => setStory(event)}
                  aria-label={`Read dispatch: ${event.title}`}
                >
                  <span className="dispatch-index" aria-hidden="true">
                    <span className="dispatch-num">{padTwo(index + 1)}</span>
                    <span className="dispatch-stamp">{event.event_date}</span>
                  </span>

                  <span className="dispatch-thumb">
                    <Picture src={event.cover_url} fallback="WiT" />
                    {event.video_url && <span className="media-kind">VIDEO RECAP</span>}
                  </span>

                  <span className="dispatch-stub" aria-hidden="true" />

                  <span className="dispatch-body">
                    <span className="dispatch-meta">DISPATCH {padTwo(index + 1)} {"//"} {event.event_date}</span>
                    <strong>{event.title}</strong>
                    <span className="dispatch-summary">{event.summary}</span>
                    <span className="dispatch-cta">
                      Read Dispatch <span aria-hidden="true">→</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-message">Event recaps will appear here.</p>
        )}

        {story && (
          <PreviewDialog title={story.title} variant="drawer" onClose={() => setStory(null)}>
            <p className="viewer-credit">DISPATCH {"//"} {story.event_date}</p>
            {story.video_url ? (
              <MediaPlayer type="video" src={story.video_url} title={story.title} poster={story.cover_url} />
            ) : (
              story.cover_url && (
                <MediaPlayer type="image" src={story.cover_url} title={story.title} className="event-modal-media" />
              )
            )}
            <p className="story-summary">{story.summary}</p>
            <div className="viewer-prose">{story.blog_content}</div>
          </PreviewDialog>
        )}
      </div>
    </section>
  );
}
