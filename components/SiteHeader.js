"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const NAV_ITEMS = [
  { key: "archive", label: "Archive", href: "/archive" },
  { key: "events", label: "Events", href: "/events" },
  { key: "members", label: "Members", href: "/members" },
  { key: "reviews", label: "Reviews", href: "/reviews" },
  { key: "collab", label: "Collab", href: "/collab" },
];

export default function SiteHeader({ variant = "page", active = "" }) {
  const isHome = variant === "home";
  const [visible, setVisible] = useState(!isHome);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    let rafId = 0;

    function updateVisibility() {
      const hero = document.querySelector(".hero");
      const shouldShow = hero ? hero.getBoundingClientRect().bottom <= 64 : window.scrollY > 120;
      setVisible(shouldShow);
      if (!shouldShow) setMenuOpen(false);
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateVisibility);
    }

    rafId = requestAnimationFrame(updateVisibility);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKey(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  function handleBrandClick(event) {
    setMenuOpen(false);
    if (!isHome) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <header
      className={`nav-bar${!isHome ? " is-solid" : ""}${visible ? " is-visible" : ""}`}
      aria-hidden={!visible}
      inert={!visible ? true : undefined}
    >
      <div className="nav-inner">
        <Link href="/" className="nav-brand" onClick={handleBrandClick}>
          WIT Insider <span>Club</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="site-nav-links"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "Close ×" : "Menu"}
        </button>

        <nav
          id="site-nav-links"
          className={`nav-links${menuOpen ? " is-open" : ""}`}
          aria-label="Primary navigation"
        >
          {!isHome && (
            <Link href="/" className="nav-home" onClick={() => setMenuOpen(false)}>
              <span aria-hidden="true">←</span> Home
            </Link>
          )}
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={active === item.key ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
