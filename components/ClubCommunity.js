import Link from "next/link";
import { CLUB_INSTAGRAM, handleUrl, instagramUrl, webUrl } from "../lib/media";
import { Picture } from "./Media";
import ReviewForm from "./ReviewForm";

function initialsOf(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "W";
}

function isDimMonogram(url, target) {
  return typeof url === "string" && url.endsWith(target);
}

export default function ClubCommunity({ members, reviews, collabs }) {
  return (
    <>
      <section id="members" className="feed-section" aria-labelledby="members-heading">
        <div className="feed-heading"><h2 id="members-heading">Club <em>members</em></h2></div>
        {members.length ? <ul className="member-grid">
          {members.map((member) => <li className="member-card" key={member.id}>
            <div className="member-avatar">
              {isDimMonogram(member.avatar_url, "/media/md.webp") ? (
                <span className="monogram-tile" role="img" aria-label={`${member.name}’s monogram`}>
                  {initialsOf(member.name)}
                </span>
              ) : (
                <Picture src={member.avatar_url} alt={`${member.name}’s avatar`} fallback={initialsOf(member.name)} />
              )}
            </div>
            <div><h3>{member.name}</h3><p className="member-role">{member.role}</p></div>
            <span className="genre-badge">{member.genre}</span><p className="member-bio">{member.bio}</p>
            <div className="member-links">
              {handleUrl(member.instagram_handle) && <a href={handleUrl(member.instagram_handle)} target="_blank" rel="noopener noreferrer">Instagram ↗</a>}
              {(() => {
                const portfolioHref = webUrl(member.portfolio_url, true);
                if (!portfolioHref) return null;
                const isExternal = portfolioHref.startsWith("http://") || portfolioHref.startsWith("https://");
                return isExternal
                  ? <a href={portfolioHref} target="_blank" rel="noopener noreferrer">Portfolio ↗</a>
                  : <Link href={portfolioHref}>Portfolio →</Link>;
              })()}
            </div>
          </li>)}
        </ul> : <p className="empty-message">Member portfolios will appear here.</p>}
      </section>
      <section id="reviews" className="feed-section" aria-labelledby="reviews-heading">
        <div className="feed-heading"><h2 id="reviews-heading">Student <em>reviews</em></h2></div>
        <div className="review-layout">
          <div className="review-list">{reviews.length ? reviews.map((review) => <figure key={review.id} className="review-quote">
            <span className="rating" aria-label={`${review.rating} out of 5`}><span aria-hidden="true">{"★".repeat(Math.max(0, Math.min(5, review.rating)))}{"☆".repeat(Math.max(0, Math.min(5, 5 - review.rating)))}</span></span>
            <blockquote>{review.message}</blockquote>
            <figcaption>{review.student_name} <span>· {review.department}</span></figcaption>
          </figure>) : <p className="empty-message">Be the first to share a review.</p>}</div>
          <ReviewForm />
        </div>
      </section>
      <section id="collab" className="feed-section collab-section" aria-labelledby="collab-heading">
        <div className="feed-heading"><h2 id="collab-heading">Collab <em>with us</em></h2>
          <a className="paper-action" href={CLUB_INSTAGRAM} target="_blank" rel="noopener noreferrer">Pitch a Collab ↗</a>
        </div>
        <ul className="partner-list">{collabs.map((page) => <li key={page.id}>
          <a href={instagramUrl(page.instagram_url) || handleUrl(page.instagram_handle) || CLUB_INSTAGRAM} target="_blank" rel="noopener noreferrer">
            <span className="partner-logo">
              {isDimMonogram(page.logo_url, "/media/listening-room.webp") ? (
                <span className="monogram-tile" aria-hidden="true">LR</span>
              ) : (
                <Picture src={page.logo_url} fallback={page.page_name?.slice(0, 1)} />
              )}
            </span>
            <span><strong>{page.page_name}</strong><small>{page.category} · @{page.instagram_handle?.replace(/^@/, "")}</small></span>
            <span aria-hidden="true">↗</span>
          </a>
        </li>)}</ul>
      </section>
    </>
  );
}
