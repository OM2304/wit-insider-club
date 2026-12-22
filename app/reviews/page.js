import { connection } from "next/server";
import SiteHeader from "../../components/SiteHeader";
import { ClubReviews } from "../../components/ClubCommunity";
import SiteFooter from "../../components/SiteFooter";
import { listApprovedReviews } from "../../lib/db";

export const metadata = { title: "Reviews · WIT Insider Club" };

export default async function ReviewsPage() {
  await connection();
  let reviews;
  try {
    reviews = await listApprovedReviews();
  } catch {
    reviews = null;
  }
  return (
    <>
      <SiteHeader variant="page" active="reviews" />
      <main className="subpage-main">
        <div className="subpage-shell">
          <header className="subpage-head">
            <p className="subpage-eyebrow">Reviews</p>
            <h1>Student <em>reviews</em></h1>
            <p className="subpage-lead">Notes from people who showed up, performed, or traded a sketchbook.</p>
          </header>
          {reviews ? (
            <ClubReviews reviews={reviews} />
          ) : (
            <p className="subpage-empty" role="status">
              Reviews are temporarily unavailable. <a href="/reviews">Try again</a>
            </p>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
