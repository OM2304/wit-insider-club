import Link from "next/link";
import { CLUB_INSTAGRAM } from "../lib/media";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <p className="site-footer-copy">© 2026 WIT Insider Club</p>
          <a
            className="site-footer-social"
            href={CLUB_INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
          >
            @wit_insider_club <span aria-hidden="true" className="out-arrow">↗</span>
          </a>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/">Home</Link>
          <Link href="/archive">Archive</Link>
          <Link href="/events">Events</Link>
          <Link href="/members">Members</Link>
          <Link href="/reviews">Reviews</Link>
          <Link href="/collab">Collab</Link>
          <Link href="/admin/login">Admin</Link>
        </nav>
      </div>
    </footer>
  );
}
