import { CLUB_INSTAGRAM, handleUrl, instagramUrl } from "../lib/media";
import { Picture } from "./Media";
import MemberPass from "./MemberPass";
import ReviewForm from "./ReviewForm";

const SAMPLE_LOGOS = {
  "/media/sketch-circle.webp": "SC",
  "/media/listening-room.webp": "LR",
};

function initialsOf(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "W";
}

export function ClubMembers({ members }) {
  return (
    <section className="members-band" aria-label="Club members">
      {members.length ? (
        <ul className="members-grid">
          {members.map((member) => (
            <MemberPass key={member.id} member={member} />
          ))}
        </ul>
      ) : (
        <p className="subpage-empty">Member profiles will appear here.</p>
      )}
    </section>
  );
}

export function ClubReviews({ reviews }) {
  return (
    <section className="reviews-band" aria-label="Student reviews">
      <div className="reviews-layout">
        <div className="reviews-list">
          {reviews.length ? (
            reviews.map((review) => {
              const score = Math.max(0, Math.min(5, Number(review.rating) || 0));
              return (
                <figure key={review.id} className="review-card">
                  <div className="review-stars" aria-label={`${score} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span key={n} className={n <= score ? "is-lit" : undefined} aria-hidden="true">★</span>
                    ))}
                  </div>
                  <blockquote>{review.message}</blockquote>
                  <figcaption>
                    <strong>{review.student_name}</strong>
                    <span>{review.department}</span>
                  </figcaption>
                </figure>
              );
            })
          ) : (
            <p className="subpage-empty">Be the first to share a review.</p>
          )}
        </div>
        <ReviewForm />
      </div>
    </section>
  );
}

export function ClubCollab({ collabs }) {
  return (
    <section className="collab-band" aria-label="Collaborations">
      {collabs.length ? (
        <ul className="collab-list">
          {collabs.map((page) => {
            const sampleMark = SAMPLE_LOGOS[page.logo_url];
            const useMonogram = !page.logo_url || Boolean(sampleMark);
            const handle = page.instagram_handle?.replace(/^@/, "");
            return (
              <li key={page.id}>
                <a
                  className="collab-row"
                  href={instagramUrl(page.instagram_url) || handleUrl(page.instagram_handle) || CLUB_INSTAGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="collab-logo">
                    {useMonogram ? (
                      <span className="unified-monogram is-light" aria-hidden="true">
                        {sampleMark ?? initialsOf(page.page_name)}
                      </span>
                    ) : (
                      <Picture src={page.logo_url} fallback={initialsOf(page.page_name)} />
                    )}
                  </span>
                  <span className="collab-copy">
                    <strong>{page.page_name}</strong>
                    <small>{page.category}{handle ? ` · @${handle}` : ""}</small>
                  </span>
                  <span className="collab-arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="subpage-empty is-crimson">Collaboration partners will appear here.</p>
      )}
      <div className="collab-action-row">
        <a
          className="collab-cta-btn"
          href={CLUB_INSTAGRAM}
          target="_blank"
          rel="noopener noreferrer"
        >
          Pitch a collab on Instagram <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div className="collab-formats">
        <h2>What we collaborate on</h2>
        <ul className="collab-format-list">
          <li>
            <h3>Open mics &amp; readings</h3>
            <p>Joint poetry nights, acoustic sets, and small-room listening sessions.</p>
          </li>
          <li>
            <h3>Sketch &amp; photo swaps</h3>
            <p>Courtyard exchanges, shared prompts, and collaborative campus zines.</p>
          </li>
          <li>
            <h3>Reels &amp; student features</h3>
            <p>Cross-posted creative work, event recaps, and club spotlights.</p>
          </li>
        </ul>
        <p className="collab-note">
          Campus pages and circles can DM{" "}
          <a href={CLUB_INSTAGRAM} target="_blank" rel="noopener noreferrer">
            @wit_insider_club
          </a>{" "}
          with their idea and timeline.
        </p>
      </div>
    </section>
  );
}

export default function ClubCommunity({ members = [], reviews = [], collabs = [] }) {
  return (
    <>
      <ClubMembers members={members} />
      <ClubReviews reviews={reviews} />
      <ClubCollab collabs={collabs} />
    </>
  );
}
