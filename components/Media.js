"use client";

import { useEffect, useId, useRef, useState } from "react";
import { videoEmbed, webUrl } from "../lib/media";

export function Picture({ src, alt = "", fallback = "WiT" }) {
  const url = webUrl(src, true);
  const [failed, setFailed] = useState("");
  return url && failed !== url
    ? <img src={url} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(url)} />
    : <span className="image-fallback" role={alt ? "img" : undefined} aria-label={alt || undefined}>{fallback}</span>;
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
  if (type === "audio") return <audio className="audio-player" controls preload="metadata" src={url} aria-label={title} />;
  const embed = videoEmbed(url);
  const posterUrl = poster ? webUrl(poster, true) : "";
  return embed
    ? <iframe className="video-player aspect-video w-full" src={embed} title={title} allow="fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
    : <video className="video-player aspect-video w-full object-cover" src={url} poster={posterUrl || undefined} controls playsInline preload="metadata" aria-label={title} />;
}

export function PreviewDialog({ title, children, onClose }) {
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
  return (
    <dialog ref={ref} className="preview-dialog" aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== ref.current) return;
        const box = ref.current.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onClose();
      }}>
      <header className="dialog-heading">
        <h2 id={titleId}>{title}</h2>
        <button type="button" onClick={onClose} className="quiet-button">Close <span aria-hidden="true">×</span></button>
      </header>
      {children}
    </dialog>
  );
}
