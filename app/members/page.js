import { connection } from "next/server";
import SiteHeader from "../../components/SiteHeader";
import { ClubMembers } from "../../components/ClubCommunity";
import SiteFooter from "../../components/SiteFooter";
import { listCollection } from "../../lib/db";

export const metadata = { title: "Members · WIT Insider Club" };

export default async function MembersPage() {
  await connection();
  let members;
  try {
    members = await listCollection("members");
  } catch {
    members = null;
  }
  return (
    <>
      <SiteHeader variant="page" active="members" />
      <main className="subpage-main">
        <div className="subpage-shell">
          <header className="subpage-head">
            <p className="subpage-eyebrow">Members</p>
            <h1>Club <em>members</em></h1>
            <p className="subpage-lead">The students making prints, songs, poetry, and motion edits behind the page.</p>
          </header>
          {members ? (
            <ClubMembers members={members} />
          ) : (
            <p className="subpage-empty" role="status">
              Members are temporarily unavailable. <a href="/members">Try again</a>
            </p>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
