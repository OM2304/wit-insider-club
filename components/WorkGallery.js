"use client";

import Link from "next/link";
import { useState } from "react";
import { CLUB_INSTAGRAM, GENRES, instagramUrl } from "../lib/media";
import { MediaPlayer, Picture, PreviewDialog } from "./Media";

const bars = [22, 37, 29, 48, 62, 45, 72, 52, 86, 66, 44, 79, 93, 61, 39, 55, 76, 89, 60, 43, 73, 54, 37, 51, 28, 18];

function Cover({ post }) {
  if (post.media_type === "image") return <Picture src={post.media_url} fallback={post.genre} />;
  if (post.media_type === "audio") {
    return <span aria-hidden="true" className="wave-cover">{bars.map((height, i) => <i key={i} style={{ height: height + "%" }} />)}</span>;
  }
  return <span className="motion-cover" aria-hidden="true"><span>▶</span></span>;
}

export default function WorkGallery({ posts, archive = false, initialQuery = "" }) {
  const [genre, setGenre] = useState("all");
  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState(null);
  const needle = query.trim().normalize("NFKC").toLowerCase();
  const visible = posts.filter((post) =>
    (genre === "all" || genre === post.genre) &&
    [post.title, post.artist_name].some((value) => (value ?? "").normalize("NFKC").toLowerCase().includes(needle))
  );
  return (
    <section className={archive ? "archive-gallery" : "feed-section"} id={archive ? "archive-works" : "works"} aria-label={archive ? "Archive works" : "Featured work"}>
      {!archive && <div className="feed-heading"><h2>Featured <em>work</em></h2></div>}
      <div className="gallery-tools">
        <div className="filter-row" role="group" aria-label="Filter works by genre">
          {["all", ...GENRES].map((name) => (
            <button key={name} type="button" aria-pressed={genre === name} onClick={() => setGenre(name)}>{name}</button>
          ))}
        </div>
        {archive && <label className="archive-search"><span className="sr-only">Search by title or artist</span>
          <input type="search" placeholder="Search by title or artist" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>}
      </div>
      {visible.length ? <ul className="work-grid" data-count={!archive && visible.length < 3 ? String(visible.length) : undefined}>
        {visible.map((post) => <li key={post.id}><button type="button" className="work-card" onClick={() => setSelected(post)} aria-label={`Preview ${post.title} by ${post.artist_name}`}>
          <span className="work-cover"><Cover post={post} /><span className="media-kind">{post.media_type}</span></span>
          <span className="work-copy"><span className="work-meta">{post.genre}</span><strong>{post.title}</strong>
            <span className="card-byline">{post.artist_name}<span className="open-work" aria-hidden="true">＋</span></span>
          </span>
        </button></li>)}
        {!archive && visible.length < 3 && (
          <li className="work-archive-item" data-span={visible.length === 1 ? "2" : "1"}>
            <Link href="/archive" className="work-archive-cta">
              <span className="work-meta">Full Archive</span>
              <strong>See more in Full Archive <span aria-hidden="true">→</span></strong>
              <span className="card-byline">Browse all club works</span>
            </Link>
          </li>
        )}
      </ul> : <p className="empty-message" role="status">{posts.length ? "No works match these filters." : "The first works will appear here."}
        {posts.length > 0 && <button className="inline-action" type="button" onClick={() => { setGenre("all"); setQuery(""); }}>Clear filters</button>}
      </p>}
      {!archive && <Link className="paper-action section-action" href="/archive">View Full Archive <span aria-hidden="true">→</span></Link>}
      {selected && <PreviewDialog title={selected.title} onClose={() => setSelected(null)}>
        <p className="viewer-credit">{selected.artist_name} <span> / {selected.genre}</span></p>
        <MediaPlayer type={selected.media_type} src={selected.media_url} title={selected.title} />
        {selected.caption && <p className="viewer-prose">{selected.caption}</p>}
        <a className="text-action" href={instagramUrl(selected.instagram_url) || CLUB_INSTAGRAM} target="_blank" rel="noopener noreferrer">
          View &amp; Comment on Instagram <span aria-hidden="true">↗</span>
        </a>
      </PreviewDialog>}
    </section>
  );
}
