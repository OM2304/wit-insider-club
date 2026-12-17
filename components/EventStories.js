"use client";

import { useState } from "react";
import { MediaPlayer, Picture, PreviewDialog } from "./Media";

export default function EventStories({ events }) {
  const [story, setStory] = useState(null);
  return (
    <section id="events" className="feed-section" aria-labelledby="events-heading">
      <div className="feed-heading"><h2 id="events-heading">Campus <em>events</em></h2></div>
      {events.length ? <ul className="event-grid">
        {events.map((event) => <li key={event.id}>
          <button className="event-card" type="button" onClick={() => setStory(event)}>
            <span className="event-cover"><Picture src={event.cover_url} fallback="WiT" />
              {event.video_url && <span className="media-kind">Video recap</span>}
            </span>
            <span className="event-copy"><span className="event-date">{event.event_date}</span>
              <strong>{event.title}</strong><span>{event.summary}</span>
              <span className="text-action">Read recap <span aria-hidden="true">→</span></span>
            </span>
          </button>
        </li>)}
      </ul> : <p className="empty-message">Event recaps will appear here.</p>}
      {story && <PreviewDialog title={story.title} onClose={() => setStory(null)}>
        <p className="viewer-credit">{story.event_date}</p>
        {story.video_url ? <MediaPlayer type="video" src={story.video_url} title={story.title} poster={story.cover_url} />
          : story.cover_url && <MediaPlayer type="image" src={story.cover_url} title={story.title} className="event-modal-media" />}
        <p className="story-summary">{story.summary}</p>
        <div className="viewer-prose">{story.blog_content}</div>
      </PreviewDialog>}
    </section>
  );
}
