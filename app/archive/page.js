import { connection } from "next/server";
import SiteHeader from "../../components/SiteHeader";
import WorkGallery from "../../components/WorkGallery";
import SiteFooter from "../../components/SiteFooter";
import { listCollection } from "../../lib/db";

export const metadata = { title: "Full Archive · WIT Insider Club" };

export default async function ArchivePage({ searchParams }) {
  await connection();
  const { q } = await searchParams;
  let posts;
  try {
    posts = await listCollection("posts");
  } catch {
    posts = null;
  }
  return (
    <>
      <SiteHeader variant="archive" />
      <main className="club-library archive-page pt-24 md:pt-28">
        <div className="archive-masthead">
          <span className="archive-stamp">CATALOG // FULL ARCHIVE</span>
          <h1>Full <em>archive</em></h1>
        </div>
        {posts ? <WorkGallery posts={posts} archive initialQuery={typeof q === "string" ? q.slice(0, 200) : ""} />
          : <p className="empty-message" role="status">The archive is temporarily unavailable. <a className="text-action" href="/archive">Try again</a></p>}
      </main>
      <SiteFooter />
    </>
  );
}
