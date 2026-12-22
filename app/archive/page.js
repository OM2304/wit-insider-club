import { connection } from "next/server";
import SiteHeader from "../../components/SiteHeader";
import WorkGallery from "../../components/WorkGallery";
import SiteFooter from "../../components/SiteFooter";
import { listCollection } from "../../lib/db";
import { GENRES } from "../../lib/media";

export const metadata = { title: "Archive · WIT Insider Club" };

export default async function ArchivePage({ searchParams }) {
  await connection();
  const { q, genre } = await searchParams;
  const rawGenre = typeof genre === "string" ? genre.trim().toLowerCase() : "";
  const initialGenre = GENRES.includes(rawGenre) ? rawGenre : "all";
  const initialQuery = typeof q === "string" ? q.slice(0, 200) : "";
  let posts;
  try {
    posts = await listCollection("posts");
  } catch {
    posts = null;
  }
  return (
    <>
      <SiteHeader variant="page" active="archive" />
      <main className="subpage-main">
        <div className="subpage-shell">
          <header className="subpage-head">
            <p className="subpage-eyebrow">Archive</p>
            <h1>Student <em>work</em></h1>
            <p className="subpage-lead">Paintings, songs, Marathi and English verse, and short reels shared by the club.</p>
          </header>
          {posts ? (
            <WorkGallery
              key={`${initialGenre}|${initialQuery}`}
              posts={posts}
              initialQuery={initialQuery}
              initialGenre={initialGenre}
            />
          ) : (
            <p className="subpage-empty" role="status">
              The archive is temporarily unavailable. <a href="/archive">Try again</a>
            </p>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
