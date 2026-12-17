"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SiteHeader({ variant = "home" }) {
  const isArchive = variant === "archive";
  const [visible, setVisible] = useState(isArchive);

  useEffect(() => {
    if (isArchive) return;

    function updateVisibility() {
      const hero = document.querySelector(".hero");
      if (!hero) {
        setVisible(window.scrollY > 120);
        return;
      }
      const rect = hero.getBoundingClientRect();
      setVisible(rect.bottom <= 64);
    }

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, [isArchive]);

  function scrollTop(event) {
    if (isArchive) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <header
      className={`site-header${isArchive ? " is-archive" : ""}${visible ? " is-visible" : ""}`}
      aria-hidden={!visible}
      inert={!visible ? true : undefined}
    >
      <div className="site-header-inner">
        <Link href="/" className="site-header-brand" onClick={scrollTop}>
          WIT Insider <span>Club</span>
        </Link>
        <nav className="site-header-nav" aria-label="Primary navigation">
          {isArchive ? (
            <Link href="/" className="site-header-back">
              <span aria-hidden="true">←</span> Back to Home
            </Link>
          ) : (
            <Link href="/archive" prefetch={false}>Archive</Link>
          )}
          <Link href="/#events">Events</Link>
          <Link href="/#members">Members</Link>
          <Link href="/#reviews">Reviews</Link>
        </nav>
      </div>
    </header>
  );
}
