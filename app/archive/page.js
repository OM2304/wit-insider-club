import Link from "next/link";
import { connection } from "next/server";
import WorkGallery from "../../components/WorkGallery";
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
    <main className="club-library archive-page">
      <header className="library-nav"><Link href="/">WIT Insider Club</Link><Link href="/#works">Featured work ↗</Link></header>
      <h1>Full <em>archive</em></h1>
      {posts ? <WorkGallery posts={posts} archive initialQuery={typeof q === "string" ? q.slice(0, 200) : ""} />
        : <p className="empty-message" role="status">The archive is temporarily unavailable. <a className="text-action" href="/archive">Try again</a></p>}
    </main>
  );
}
