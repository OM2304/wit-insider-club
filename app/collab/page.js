import { connection } from "next/server";
import SiteHeader from "../../components/SiteHeader";
import { ClubCollab } from "../../components/ClubCommunity";
import SiteFooter from "../../components/SiteFooter";
import { listCollection } from "../../lib/db";

export const metadata = { title: "Collab · WIT Insider Club" };

export default async function CollabPage() {
  await connection();
  let collabs;
  try {
    collabs = await listCollection("collabs");
  } catch {
    collabs = null;
  }
  return (
    <>
      <SiteHeader variant="page" active="collab" />
      <main className="subpage-main collab-surface">
        <div className="subpage-shell">
          <header className="subpage-head is-crimson">
            <p className="subpage-eyebrow">Collaborations</p>
            <h1>Collab <em>with us</em></h1>
            <p className="subpage-lead">Campus circles, artists, and student pages we host sessions and share work with.</p>
          </header>
          {collabs ? (
            <ClubCollab collabs={collabs} />
          ) : (
            <p className="subpage-empty is-crimson" role="status">
              Collaborations are temporarily unavailable. <a href="/collab">Try again</a>
            </p>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
