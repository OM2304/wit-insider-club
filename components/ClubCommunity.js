import { CLUB_INSTAGRAM, handleUrl, instagramUrl, webUrl } from "../lib/media";
import { Picture } from "./Media";
import ReviewForm from "./ReviewForm";

export default function ClubCommunity({ members, reviews, collabs }) {
  return (
    <>
      <section id="members" className="feed-section" aria-labelledby="members-heading">
        <div className="feed-heading"><h2 id="members-heading">Club <em>members</em></h2></div>
        {members.length ? <ul className="member-grid">
          {members.map((member) => <li className="member-card" key={member.id}>
            <div className="member-avatar"><Picture src={member.avatar_url} alt={`${member.name}’s avatar`} fallback={member.name?.slice(0, 1)} /></div>
            <div><h3>{member.name}</h3><p className="member-role">{member.role}</p></div>
            <span className="genre-badge">{member.genre}</span><p className="member-bio">{member.bio}</p>
            <div className="member-links">
              {handleUrl(member.instagram_handle) && <a href={handleUrl(member.instagram_handle)} target="_blank" rel="noreferrer">Instagram ↗</a>}
              {webUrl(member.portfolio_url, true) && <a href={webUrl(member.portfolio_url, true)}>Portfolio ↗</a>}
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
          <a className="paper-action" href={CLUB_INSTAGRAM} target="_blank" rel="noreferrer">Pitch a Collab ↗</a>
        </div>
        <ul className="partner-list">{collabs.map((page) => <li key={page.id}>
          <a href={instagramUrl(page.instagram_url) || handleUrl(page.instagram_handle) || CLUB_INSTAGRAM} target="_blank" rel="noreferrer">
            <span className="partner-logo"><Picture src={page.logo_url} fallback={page.page_name?.slice(0, 1)} /></span>
            <span><strong>{page.page_name}</strong><small>{page.category} · @{page.instagram_handle?.replace(/^@/, "")}</small></span>
            <span aria-hidden="true">↗</span>
          </a>
        </li>)}</ul>
      </section>
    </>
  );
}
