"use client";

import { useEffect, useId, useRef, useState } from "react";
import { videoEmbed, webUrl } from "../lib/media";

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function Picture({ src, alt = "", fallback = "WiT" }) {
  const url = webUrl(src, true);
  const [failed, setFailed] = useState("");
  return url && failed !== url
    ? <img src={url} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(url)} />
    : <span className="image-fallback" role={alt ? "img" : undefined} aria-label={alt || undefined}>{fallback}</span>;
}

export function AudioDeck({ src, title }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [error, setError] = useState(false);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio || error) return;
    if (audio.paused) {
      audio.play().catch(() => setError(true));
    } else {
      audio.pause();
    }
  }

  function handleSeek(event) {
    const audio = audioRef.current;
    if (!audio) return;
    const nextTime = Number(event.target.value);
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="audio-deck" role="group" aria-label={`Audio player for ${title}`}>
      <audio
        ref={audioRef}
        preload="metadata"
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setCurrentTime(0); }}
        onLoadedMetadata={(event) => {
          const d = event.currentTarget.duration;
          if (Number.isFinite(d)) setDuration(d);
        }}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onError={() => setError(true)}
      />
      <div className="audio-deck-top">
        <button
          type="button"
          className="audio-deck-btn"
          onClick={togglePlay}
          disabled={error}
          aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        >
          {playing ? "Pause ❚❚" : "Play ▶"}
        </button>
        <div className="audio-deck-meta">
          <span className="audio-deck-tag">Audio track</span>
          <span className="audio-deck-time" aria-live="off">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>
      </div>
      <div className="audio-deck-track">
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.1}
          value={duration > 0 ? currentTime : 0}
          disabled={error || duration <= 0}
          onChange={handleSeek}
          aria-label={`Seek ${title}`}
          style={{ "--progress": `${progress}%` }}
        />
      </div>
      {error && <p className="audio-deck-error">Audio playback is unavailable for this file.</p>}
    </div>
  );
}

export function MediaPlayer({ type, src, title, poster, className = "" }) {
  const url = webUrl(src, true);
  if (!url) return <p>Media is unavailable.</p>;
  if (type === "image") {
    return (
      <div className={`viewer-image ${className}`.trim()}>
        <Picture src={url} alt={title} fallback="Image unavailable" />
      </div>
    );
  }
  if (type === "audio") return <AudioDeck key={url} src={url} title={title} />;
  const embed = videoEmbed(url);
  const posterUrl = poster ? webUrl(poster, true) : "";
  return embed ? (
    <iframe
      className="video-player"
      src={embed}
      title={title}
      allow="fullscreen; picture-in-picture"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  ) : (
    <video
      className="video-player"
      src={url}
      poster={posterUrl || undefined}
      controls
      playsInline
      preload="metadata"
      aria-label={title}
    />
  );
}

export function PreviewDialog({ title, children, onClose, variant = "modal" }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const dialogClass = variant === "drawer" ? "preview-dialog dispatch-drawer" : "preview-dialog";

  return (
    <dialog
      ref={ref}
      className={dialogClass}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== ref.current) return;
        const box = ref.current.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClose();
      }}
    >
      <header className="dialog-heading">
        <h2 id={titleId}>{title}</h2>
        <button type="button" onClick={onClose} className="quiet-button">Close <span aria-hidden="true">×</span></button>
      </header>
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}
