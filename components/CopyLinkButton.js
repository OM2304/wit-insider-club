"use client";

import { useEffect, useRef, useState } from "react";

function fallbackCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, text.length);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
  return copied;
}

export default function CopyLinkButton() {
  const [status, setStatus] = useState("");
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function announce(message) {
    setStatus(message);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setStatus("");
      timerRef.current = null;
    }, 2200);
  }

  async function handleCopy() {
    const url = window.location.href;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        copied = fallbackCopy(url);
      } catch {
        copied = false;
      }
    }
    announce(copied ? "Link copied" : "Could not copy link");
  }

  return (
    <span className="copy-link-wrap">
      <button type="button" className="copy-link-btn" onClick={handleCopy}>
        Copy link
      </button>
      <span className="copy-link-status" role="status" aria-live="polite">
        {status}
      </span>
    </span>
  );
}
