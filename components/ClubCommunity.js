import { CLUB_INSTAGRAM, handleUrl, instagramUrl } from "../lib/media";
import { Picture } from "./Media";
import MemberPass from "./MemberPass";
import ReviewForm from "./ReviewForm";

function padTwo(n) {
  return String(n).padStart(2, "0");
}

function isDimCollabLogo(url) {
  return typeof url === "string" && url.endsWith("/media/listening-room.webp");
}

export default function ClubCommunity({ members, reviews, collabs }) {
  return (
    <>
      <section id="members" className="feed-section sheet-members" aria-labelledby="members-heading">
        <div className="sheet-inner">
          <div className="feed-heading">
            <div>
              <span className="sheet-kicker">DARKROOM PASS WALL // CREW</span>
              <h2 id="members-heading">Club <em>members</em></h2>
            </div>
            <span className="sheet-count">{padTwo(members.length)} ACTIVE PASSES</span>
          </div>
          {members.length ? (
            <ul className="member-grid">
              {members.map((member, index) => (
                <MemberPass key={member.id} member={member} index={index} />
              ))}
            </ul>
          ) : (
            <p className="empty-message">Member portfolios will appear here.</p>
          )}
        </div>
      </section>

      <section id="reviews" className="feed-section sheet-reviews" aria-labelledby="reviews-heading">
        <div className="sheet-inner">
          <div className="feed-heading">
            <div>
              <span className="sheet-kicker">NOTICEBOARD // STUDENT NOTES</span>
              <h2 id="reviews-heading">Student <em>reviews</em></h2>
            </div>
            <span className="sheet-count">{padTwo(reviews.length)} PINNED SLIPS</span>
          </div>

          <div className="review-layout">
            <div className="review-wall">
              {reviews.length ? (
                reviews.map((review, index) => {
                  const score = Math.max(0, Math.min(5, Number(review.rating) || 0));
                  return (
                    <figure key={review.id} className="review-slip zine-reveal">
                      <span className="slip-tape" aria-hidden="true" />
                      <div className="slip-head">
                        <span className="slip-no">SLIP {padTwo(index + 1)}</span>
                        <span className="tally-marks" aria-label={`${score} out of 5`}>
                          {[0, 1, 2, 3, 4].map((mark) => (
                            <i key={mark} className={mark < score ? "is-inked" : undefined} aria-hidden="true" />
                          ))}
                          <span className="tally-score" aria-hidden="true">{score}/5</span>
                        </span>
                      </div>
                      <blockquote>{review.message}</blockquote>
                      <figcaption>
                        <span>{review.student_name}</span>
                        <span className="slip-dept">{"//"} {review.department}</span>
                      </figcaption>
                    </figure>
                  );
                })
              ) : (
                <p className="empty-message">Be the first to share a review.</p>
              )}
            </div>
            <ReviewForm />
          </div>
        </div>
      </section>

      <section id="collab" className="feed-section sheet-collab" aria-labelledby="collab-heading">
        <div className="sheet-inner">
          <div className="feed-heading">
            <div>
              <span className="sheet-kicker collab-kicker">PRESS DIRECTORY // ALLIES &amp; CIRCLES</span>
              <h2 id="collab-heading">Collab <em>with us</em></h2>
            </div>
            <a
              className="collab-cta"
              href={CLUB_INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
            >
              Pitch a Collab <span aria-hidden="true">↗</span>
            </a>
          </div>

          <ul className="partner-list">
            {collabs.map((page, index) => (
              <li key={page.id}>
                <a
                  className="partner-index-card"
                  href={instagramUrl(page.instagram_url) || handleUrl(page.instagram_handle) || CLUB_INSTAGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="partner-index-no" aria-hidden="true">{padTwo(index + 1)}</span>
                  <span className="partner-logo">
                    {isDimCollabLogo(page.logo_url) ? (
                      <span className="monogram-tile monogram-paper" aria-hidden="true">LR</span>
                    ) : (
                      <Picture src={page.logo_url} fallback={page.page_name?.slice(0, 1)} />
                    )}
                  </span>
                  <span className="partner-copy">
                    <strong>{page.page_name}</strong>
                    <small>{page.category} · @{page.instagram_handle?.replace(/^@/, "")}</small>
                  </span>
                  <span className="partner-arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
