"use client";

import { useState } from "react";
import Link from "next/link";
import { handleUrl, webUrl } from "../lib/media";
import { Picture } from "./Media";

const SAMPLE_AVATARS = /^\/media\/(ak|ip|md|ns)\.webp$/i;

function initialsOf(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "W";
}

export default function MemberPass({ member }) {
  const [showBio, setShowBio] = useState(false);
  const igHref = handleUrl(member.instagram_handle);
  const portfolioHref = webUrl(member.portfolio_url, true);
  const isExternalPortfolio = portfolioHref.startsWith("http://") || portfolioHref.startsWith("https://");
  const useMonogram = !member.avatar_url || SAMPLE_AVATARS.test(member.avatar_url);

  return (
    <li className="member-card">
      <div className="member-card-head">
        <div className="member-avatar">
          {useMonogram ? (
            <span className="unified-monogram" role="img" aria-label={`${member.name}’s initials`}>
              {initialsOf(member.name)}
            </span>
          ) : (
            <Picture src={member.avatar_url} alt={`${member.name}’s portrait`} fallback={initialsOf(member.name)} />
          )}
        </div>
        <span className="member-genre">{member.genre}</span>
      </div>

      {!showBio ? (
        <div className="member-card-body">
          <h3>{member.name}</h3>
          <p className="member-role">{member.role}</p>
        </div>
      ) : (
        <div className="member-card-body">
          <h3>{member.name}</h3>
          <p className="member-bio">{member.bio}</p>
          <div className="member-card-links">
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
                  Archive <span aria-hidden="true">→</span>
                </Link>
              )
            )}
          </div>
        </div>
      )}

      <div className="member-card-foot">
        <button
          type="button"
          className="member-toggle"
          aria-expanded={showBio}
          onClick={() => setShowBio((open) => !open)}
        >
          {showBio ? "← Back" : "About →"}
        </button>
      </div>
    </li>
  );
}
