"use client";

import Link from "next/link";
import { useState } from "react";
import { flushSync } from "react-dom";
import { CLUB_INSTAGRAM, GENRES, instagramUrl, webUrl } from "../lib/media";
import { MediaPlayer, Picture, PreviewDialog } from "./Media";

const bars = [22, 37, 29, 48, 62, 45, 72, 52, 86, 66, 44, 79, 93, 61, 39, 55, 76, 89, 60, 43, 73, 54, 37, 51, 28, 18];

function padTwo(n) {
  return String(n).padStart(2, "0");
}

function mediumPrefix(post) {
  if (post.media_type === "audio") return "AUDIO";
  if (post.media_type === "video") return "REEL";
  if (post.genre === "poetry") return "VERSE";
  return "PLATE";
}

function hasDevanagari(text = "") {
  return /[\u0900-\u097F]/.test(text);
}

function runWithViewTransition(update) {
  if (
    typeof document !== "undefined"
    && typeof document.startViewTransition === "function"
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.startViewTransition(() => {
      flushSync(update);
    });
  } else {
    update();
  }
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

export default function WorkGallery({ posts, archive = false, initialQuery = "" }) {
  const [genre, setGenre] = useState("all");
  const [viewMode, setViewMode] = useState("plates");
  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null);

  const needle = query.trim().normalize("NFKC").toLowerCase();
  const visible = posts.filter((post) =>
    (genre === "all" || genre === post.genre) &&
    [post.title, post.artist_name].some((value) => (value ?? "").normalize("NFKC").toLowerCase().includes(needle))
  );

  const counts = {
    all: posts.length,
    ...Object.fromEntries(GENRES.map((name) => [name, posts.filter((p) => p.genre === name).length])),
  };

  function selectGenre(name) {
    if (name === genre) return;
    runWithViewTransition(() => setGenre(name));
  }

  function selectView(mode) {
    if (mode === viewMode) return;
    setHoveredRow(null);
    runWithViewTransition(() => setViewMode(mode));
  }

  function showPreview(post, element) {
    const rect = element.getBoundingClientRect();
    const top = Math.max(88, Math.min(window.innerHeight - 240, rect.top - 40));
    setHoveredRow({ post, top });
  }

  const hoverUrl = hoveredRow?.post?.media_type === "image" ? webUrl(hoveredRow.post.media_url, true) : "";

  return (
    <section
      className={archive ? "archive-gallery" : "feed-section sheet-works"}
      id={archive ? "archive-works" : "works"}
      aria-label={archive ? "Archive works" : "Featured work"}
    >
      <div className={archive ? "" : "sheet-inner"}>
        {!archive && (
          <div className="feed-heading">
            <div>
              <span className="sheet-kicker">CONTACT SHEET // FEATURED WORK</span>
              <h2>Featured <em>work</em></h2>
            </div>
            <Link className="sheet-top-link" href="/archive">
              Open Full Archive <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}

        <div className="gallery-tools">
          <div className="filter-row editorial-tabs" role="group" aria-label="Filter works by genre">
            {["all", ...GENRES].map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={genre === name}
                onClick={() => selectGenre(name)}
              >
                {name.toUpperCase()} <span>[{padTwo(counts[name] ?? 0)}]</span>
              </button>
            ))}
          </div>

          <div className="gallery-controls-right">
            {archive && (
              <label className="archive-search">
                <span className="sr-only">Search by title or artist</span>
                <input
                  type="search"
                  placeholder="Search title or artist…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
            )}
            <div className="view-toggle" role="group" aria-label="Gallery view mode">
              <button
                type="button"
                aria-pressed={viewMode === "plates"}
                onClick={() => selectView("plates")}
              >
                PLATES
              </button>
              <span aria-hidden="true" className="view-sep">|</span>
              <button
                type="button"
                aria-pressed={viewMode === "index"}
                onClick={() => selectView("index")}
              >
                INDEX
              </button>
            </div>
          </div>
        </div>

        {visible.length ? (
          viewMode === "plates" ? (
            <ul className="work-grid">
              {visible.map((post, index) => {
                const isDevanagari = hasDevanagari(post.title) || hasDevanagari(post.caption);
                const plateNo = padTwo(index + 1);
                return (
                  <li key={post.id}>
                    <button
                      type="button"
                      className="work-card zine-reveal"
                      data-medium={post.media_type}
                      data-genre={post.genre}
                      data-script={isDevanagari ? "devanagari" : undefined}
                      onClick={() => setSelected(post)}
                      aria-label={`Preview ${post.title} by ${post.artist_name}`}
                    >
                      <span className="crop-mark crop-tl" aria-hidden="true">+</span>
                      <span className="crop-mark crop-tr" aria-hidden="true">+</span>
                      <span className="plate-header">
                        <span>{mediumPrefix(post)} {plateNo} {"//"} {post.genre.toUpperCase()}</span>
                        <span>{post.media_type.toUpperCase()}</span>
                      </span>
                      <span className="work-cover">
                        <Cover post={post} />
                        <span className="media-kind">{post.media_type}</span>
                      </span>
                      <span className="work-copy">
                        <strong className={isDevanagari ? "devanagari-title" : undefined}>{post.title}</strong>
                        <span className="card-byline">
                          <span>{post.artist_name}</span>
                          <span className="open-work" aria-hidden="true">VIEW →</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
              {!archive && visible.length < 3 && (
                <li className="work-archive-item" data-span={visible.length === 1 ? "2" : "1"}>
                  <Link href="/archive" className="work-archive-cta">
                    <span className="work-meta">CATALOG STUB // {padTwo(posts.length)} TOTAL ENTRIES</span>
                    <strong>Open Full Archive <span aria-hidden="true">→</span></strong>
                    <span className="card-byline">Browse every plate, audio reel, and verse in the club ledger</span>
                  </Link>
                </li>
              )}
            </ul>
          ) : (
            <div className="index-ledger-wrap" onMouseLeave={() => setHoveredRow(null)}>
              <table className="index-ledger">
                <thead>
                  <tr>
                    <th scope="col">NO.</th>
                    <th scope="col">TITLE</th>
                    <th scope="col">MEDIUM</th>
                    <th scope="col">ARTIST</th>
                    <th scope="col">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((post, index) => (
                    <tr
                      key={post.id}
                      onMouseEnter={(event) => showPreview(post, event.currentTarget)}
                    >
                      <td className="ledger-no">{padTwo(index + 1)}</td>
                      <td className={`ledger-title${hasDevanagari(post.title) ? " devanagari-title" : ""}`}>
                        {post.title}
                      </td>
                      <td className="ledger-medium">{post.genre.toUpperCase()} / {post.media_type.toUpperCase()}</td>
                      <td className="ledger-artist">{post.artist_name}</td>
                      <td className="ledger-action">
                        <button
                          type="button"
                          onFocus={(event) => showPreview(post, event.currentTarget)}
                          onBlur={() => setHoveredRow(null)}
                          onClick={() => setSelected(post)}
                        >
                          OPEN PLATE →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {hoveredRow && (
                <div
                  className="index-hover-preview"
                  aria-hidden="true"
                  style={{ top: `${hoveredRow.top}px` }}
                >
                  {hoverUrl ? (
                    <Picture src={hoveredRow.post.media_url} alt="" fallback={hoveredRow.post.genre} />
                  ) : (
                    <div className="index-hover-specimen">
                      <span>{mediumPrefix(hoveredRow.post)}</span>
                      <strong>{hoveredRow.post.media_type.toUpperCase()}</strong>
                    </div>
                  )}
                  <span className="index-hover-caption">{hoveredRow.post.title}</span>
                </div>
              )}
            </div>
          )
        ) : (
          <p className="empty-message" role="status">
            {posts.length ? "No works match these filters." : "The first works will appear here."}
            {posts.length > 0 && (
              <button className="inline-action" type="button" onClick={() => { setGenre("all"); setQuery(""); }}>
                Clear filters
              </button>
            )}
          </p>
        )}

        {selected && (
          <PreviewDialog title={selected.title} onClose={() => setSelected(null)}>
            <p className="viewer-credit">
              {selected.artist_name} <span>{"//"} {selected.genre} {"//"} {selected.media_type}</span>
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
              View &amp; Comment on Instagram <span aria-hidden="true">↗</span>
            </a>
          </PreviewDialog>
        )}
      </div>
    </section>
  );
}
