"use client";

import { useState } from "react";
import { CLUB_INSTAGRAM, GENRES, instagramUrl } from "../lib/media";
import { MediaPlayer, Picture, PreviewDialog } from "./Media";

const bars = [22, 37, 29, 48, 62, 45, 72, 52, 86, 66, 44, 79, 93, 61, 39, 55, 76, 89, 60, 43, 73, 54, 37, 51, 28, 18];

function hasDevanagari(text = "") {
  return /[\u0900-\u097F]/.test(text);
}

function Cover({ post }) {
  if (post.media_type === "image") return <Picture src={post.media_url} fallback={post.genre} />;
  if (post.media_type === "audio") {
    return (
      <span aria-hidden="true" className="wave-cover">
        {bars.map((height, i) => <i key={i} style={{ height: height + "%" }} />)}
      </span>
    );
  }
  return <span className="motion-cover" aria-hidden="true"><span>▶</span></span>;
}

export default function WorkGallery({ posts, initialQuery = "", initialGenre = "all" }) {
  const [genre, setGenre] = useState(initialGenre);
  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState(null);

  function selectGenre(name) {
    setGenre(name);
    const params = new URLSearchParams(window.location.search);
    if (name === "all") {
      params.delete("genre");
    } else {
      params.set("genre", name);
    }
    const search = params.toString();
    const nextUrl = search ? `${window.location.pathname}?${search}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }

  function clearFilters() {
    setGenre("all");
    setQuery("");
    const params = new URLSearchParams(window.location.search);
    params.delete("genre");
    params.delete("q");
    const search = params.toString();
    const nextUrl = search ? `${window.location.pathname}?${search}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }

  const needle = query.trim().normalize("NFKC").toLowerCase();
  const visible = posts.filter((post) =>
    (genre === "all" || genre === post.genre) &&
    [post.title, post.artist_name].some((value) => (value ?? "").normalize("NFKC").toLowerCase().includes(needle))
  );

  const showSubmitSlot = !needle && visible.length > 0 && visible.length % 3 !== 0;

  return (
    <section className="gallery-band" aria-label="Archive works">
      <div className="gallery-bar">
        <div className="gallery-tabs" role="group" aria-label="Filter works by genre">
          {["all", ...GENRES].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={genre === name}
              onClick={() => selectGenre(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <label className="gallery-search">
          <span className="sr-only">Search by title or artist</span>
          <input
            type="search"
            placeholder="Search title or artist…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {visible.length ? (
        <ul className="gallery-grid">
          {visible.map((post) => {
            const isDevanagari = hasDevanagari(post.title);
            return (
              <li key={post.id}>
                <button
                  type="button"
                  className="gallery-card"
                  onClick={() => setSelected(post)}
                  aria-label={`Preview ${post.title} by ${post.artist_name}`}
                >
                  <span className="gallery-thumb">
                    <Cover post={post} />
                  </span>
                  <span className="gallery-body">
                    <span className="gallery-meta">{post.genre}</span>
                    <strong className={isDevanagari ? "devanagari-title" : undefined}>{post.title}</strong>
                    <span className="gallery-foot">
                      <span>{post.artist_name}</span>
                      <span className="gallery-open" aria-hidden="true">View →</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
          {showSubmitSlot && (
            <li>
              <a
                className="gallery-submit-card"
                href={CLUB_INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="gallery-meta">Share yours</span>
                <strong>Tag @wit_insider_club <span aria-hidden="true">↗</span></strong>
                <span className="gallery-submit-copy">Send a painting, track, poem, or clip to be featured here.</span>
              </a>
            </li>
          )}
        </ul>
      ) : (
        <p className="subpage-empty" role="status">
          {posts.length ? "No works match these filters." : "The first works will appear here."}{" "}
          {posts.length > 0 && (
            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </p>
      )}

      {selected && (
        <PreviewDialog title={selected.title} onClose={() => setSelected(null)}>
          <p className="viewer-credit">
            {selected.artist_name} <span>· {selected.genre} · {selected.media_type}</span>
          </p>
          <MediaPlayer type={selected.media_type} src={selected.media_url} title={selected.title} />
          {selected.caption && (
            <p className={`viewer-prose${hasDevanagari(selected.caption) ? " devanagari-prose" : ""}`}>
              {selected.caption}
            </p>
          )}
          <a
            className="text-action"
            href={instagramUrl(selected.instagram_url) || CLUB_INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on Instagram <span aria-hidden="true">↗</span>
          </a>
        </PreviewDialog>
      )}
    </section>
  );
}
