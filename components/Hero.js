"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import RippleGrid from "./RippleGrid";

const TITLE = "iNSiDER";
const FACES = ["block", "serif", "mono"];
const REST = { at: 6500, beat: "rest" };

// Scramble with glyphs from the display font, settling one letter every two ticks.
function scrambledTitle(tick) {
  const alphabet = "DNSiRE";
  return Array.from(TITLE, (letter, index) => (
    index < Math.floor(tick / 2) ? letter : alphabet[(tick + index * 5) % alphabet.length]
  )).join("");
}

const CUES = [
  { at: 0, beat: "dot" },
  { at: 320, beat: "expand" },
  ...Array.from({ length: TITLE.length * 2 + 1 }, (_, tick) => ({
    at: 1620 + tick * 96, beat: "scramble", letters: scrambledTitle(tick),
  })),
  ...["serif", "mono", "block", "serif", "mono", "block"].map((face, index) => ({
    at: 3220 + index * 260, beat: "flip", face,
  })),
  { at: 4800, beat: "shockwave" },
  REST,
];

export default function Hero() {
  const heroRef = useRef(null);
  const cueTimer = useRef(null);
  const hoverTimer = useRef(null);
  const [cue, setCue] = useState(CUES[0]);
  const [faceIndex, setFaceIndex] = useState(0);
  const playing = cue !== REST;
  const face = playing ? (cue.face ?? "block") : FACES[faceIndex];

  const finish = useCallback(() => {
    window.clearTimeout(cueTimer.current);
    try { window.sessionStorage.setItem("wit_intro_seen", "1"); } catch {}
    setCue(REST);
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem("wit_intro_seen") === "1";
    } catch {}
    if (!hash && !seen) return;

    window.clearTimeout(cueTimer.current);
    cueTimer.current = window.setTimeout(finish, 0);

    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    if (!id) return;

    const scrollToTarget = () => {
      const target = document.getElementById(id);
      if (!target) return false;
      target.scrollIntoView({ behavior: "auto", block: "start" });
      return true;
    };

    if (scrollToTarget()) return;

    const observer = new MutationObserver(() => {
      if (scrollToTarget()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const fallbackTimer = window.setTimeout(() => observer.disconnect(), 2500);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [finish]);

  useEffect(() => {
    if (!playing) {
      try { window.sessionStorage.setItem("wit_intro_seen", "1"); } catch {}
      return;
    }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let index = 0;

    // Use one clock so a delayed frame resumes at its current beat.
    function tick() {
      const elapsed = performance.now() - start;
      while (index + 1 < CUES.length && CUES[index + 1].at <= elapsed) index++;
      setCue(CUES[index]);
      if (index + 1 < CUES.length) {
        cueTimer.current = window.setTimeout(tick, Math.ceil(CUES[index + 1].at - elapsed));
      }
    }
    function onKey(event) { if (event.key === "Escape") finish(); }
    function onMotionChange() { if (motion.matches) finish(); }

    cueTimer.current = motion.matches
      ? window.setTimeout(finish, 0)
      : window.setTimeout(tick, CUES[1].at);
    motion.addEventListener("change", onMotionChange);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(cueTimer.current);
      motion.removeEventListener("change", onMotionChange);
      window.removeEventListener("keydown", onKey);
    };
  }, [playing, finish]);

  function advanceFace() {
    setFaceIndex((index) => (index + 1) % FACES.length);
  }
  function stopHover() {
    window.clearInterval(hoverTimer.current);
    hoverTimer.current = null;
  }
  function startHover(event) {
    if (playing || event.pointerType === "touch" || hoverTimer.current !== null) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hoverTimer.current = window.setInterval(advanceFace, 1250);
    }
  }
  useEffect(() => stopHover, []);

  function replay() {
    stopHover();
    setFaceIndex(0);
    setCue(CUES[0]);
  }

  return (
    <section
      ref={heroRef}
      className="hero isolate relative overflow-hidden bg-crimson text-paper"
      aria-label="WIT Insider Club"
      data-beat={cue.beat}
    >
      <RippleGrid surfaceRef={heroRef} beat={cue.beat} />
      <div className="poster-controls absolute inset-0">
        <div className="poster-top flex items-start justify-between gap-4" inert={playing}>
          <p className="tagline">SHOW YOUR SIDE <br />BEYOND THE ID CARD</p>
          <nav className="hero-nav" aria-label="Club sections">
            <Link href="/archive" prefetch={false}>Archive</Link>
            <a href="#events">Events</a>
            <a href="#members">Members</a>
            <a href="#reviews">Reviews</a>
          </nav>
          <a
            className="handle-link"
            href="https://www.instagram.com/wit_insider_club/"
            target="_blank"
            rel="noopener noreferrer"
          >
            @wit_insider_club <span aria-hidden="true" className="out-arrow">↗</span>
          </a>
        </div>
        <h1 className="wordmark" aria-label="WiT iNSiDER">
          <button
            type="button"
            className="wordmark-top"
            disabled={playing}
            aria-label="WiT, change typeface"
            title="Change typeface"
            onPointerEnter={startHover}
            onPointerLeave={stopHover}
            onPointerCancel={stopHover}
            onBlur={stopHover}
            onClick={() => { stopHover(); advanceFace(); }}
          >
            {FACES.map((name) => (
              <span key={name} aria-hidden="true" className={`type-face face-${name}`} data-visible={face === name}>
                WiT
              </span>
            ))}
          </button>
          <span className="wordmark-bottom" aria-hidden="true">
            {Array.from(TITLE, (letter, index) => {
              const glyph = cue.letters?.[index];
              return (
                <span key={index} className="wordmark-letter" data-glyph={glyph && glyph !== letter ? glyph : undefined}>
                  {letter}
                </span>
              );
            })}
          </span>
        </h1>
        <div className="poster-bottom flex items-center justify-between gap-4">
          <a className="explore-button" href="#intro" inert={playing}>
            Explore Club <span aria-hidden="true" className="down-arrow">↓</span>
          </a>
          <button type="button" className={playing ? "skip-button" : "replay-button"} onClick={playing ? finish : replay}>
            <span className={playing ? "skip-symbol" : "play-symbol"} aria-hidden="true" />
            {playing ? "Skip Intro" : "Replay Intro"}
          </button>
        </div>
      </div>
    </section>
  );
}
