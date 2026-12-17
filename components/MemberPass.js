"use client";

import { useState } from "react";
import Link from "next/link";
import { handleUrl, webUrl } from "../lib/media";
import { Picture } from "./Media";

function initialsOf(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "W";
}

function isDimMonogram(url) {
  return typeof url === "string" && url.endsWith("/media/md.webp");
}

export default function MemberPass({ member, index }) {
  const [flipped, setFlipped] = useState(false);
  const serial = `WIT-${String(index + 1).padStart(2, "0")}`;
  const igHref = handleUrl(member.instagram_handle);
  const portfolioHref = webUrl(member.portfolio_url, true);
  const isExternalPortfolio = portfolioHref.startsWith("http://") || portfolioHref.startsWith("https://");

  return (
    <li className={`member-pass zine-reveal${flipped ? " is-flipped" : ""}`}>
      <div className="pass-punch" aria-hidden="true">
        <span className="pass-slot" />
      </div>

      <div className="pass-stage">
        <div className="pass-face pass-front" inert={flipped ? true : undefined}>
          <div className="pass-topline">
            <span className="pass-serial">{serial}</span>
            <span className="pass-stamp">{member.genre}</span>
          </div>

          <div className="pass-identity">
            <div className="pass-photo">
              {isDimMonogram(member.avatar_url) ? (
                <span className="monogram-tile monogram-crimson" role="img" aria-label={`${member.name}’s monogram`}>
                  {initialsOf(member.name)}
                </span>
              ) : (
                <Picture src={member.avatar_url} alt={`${member.name}’s portrait`} fallback={initialsOf(member.name)} />
              )}
            </div>
            <div className="pass-heading">
              <h3>{member.name}</h3>
              <p className="member-role">{member.role}</p>
            </div>
          </div>

          <div className="pass-barcode" aria-hidden="true">
            <span className="barcode-bars" />
            <span className="barcode-code">INSIDER PASS {"//"} {serial}</span>
          </div>

          <div className="pass-footer">
            <button
              type="button"
              className="pass-flip-btn"
              aria-pressed={flipped}
              onClick={() => setFlipped(true)}
            >
              Flip Pass <span aria-hidden="true">↻</span>
            </button>
          </div>
        </div>

        <div className="pass-face pass-back" inert={!flipped ? true : undefined}>
          <div className="pass-topline">
            <span className="pass-serial">BEYOND THE ID {"//"} {serial}</span>
            <span className="pass-stamp">{member.genre}</span>
          </div>

          <div className="pass-back-body">
            <h4>{member.name}</h4>
            <p className="member-bio">{member.bio}</p>
          </div>

          <div className="member-links">
            {igHref && (
              <a href={igHref} target="_blank" rel="noopener noreferrer">
                Instagram <span aria-hidden="true">↗</span>
              </a>
            )}
            {portfolioHref && (
              isExternalPortfolio ? (
                <a href={portfolioHref} target="_blank" rel="noopener noreferrer">
                  Portfolio <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <Link href={portfolioHref}>
                  Portfolio <span aria-hidden="true">→</span>
                </Link>
              )
            )}
          </div>

          <div className="pass-footer">
            <button
              type="button"
              className="pass-flip-btn"
              aria-pressed={flipped}
              onClick={() => setFlipped(false)}
            >
              <span aria-hidden="true">←</span> Front of Pass
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
