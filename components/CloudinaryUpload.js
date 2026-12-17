"use client";

import { useEffect, useId, useRef, useState } from "react";
import { webUrl } from "../lib/media";

const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_MEDIA_BYTES = 50 * 1024 * 1024;

function isImageFile(file) {
  return file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(file.name);
}

function isMediaFile(file) {
  return isImageFile(file)
    || file.type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name)
    || file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
}

function mediaType(file, resource) {
  if (file.type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name)) return "audio";
  if (file.type.startsWith("video/") || resource === "video") return "video";
  return "image";
}

export default function CloudinaryUpload({ field, value, onChange, onUploading }) {
  const urlId = useId();
  const fileId = useId();
  const active = useRef(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  useEffect(() => () => active.current?.abort(), []);

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!cloud || !preset) {
      setStatus("Cloudinary uploads are not configured. Enter a media URL above.");
      return;
    }
    if (field.accept === "image" && !isImageFile(file)) {
      setStatus("Choose a valid image file (PNG, JPG, WebP, GIF, or AVIF).");
      return;
    }
    if (field.accept !== "image" && !isMediaFile(file)) {
      setStatus("Choose a valid image, audio, or video file.");
      return;
    }
    const maxBytes = field.accept === "image" || isImageFile(file) ? MAX_IMAGE_BYTES : MAX_MEDIA_BYTES;
    if (file.size > maxBytes) {
      setStatus(`File is too large. Maximum size is ${Math.round(maxBytes / (1024 * 1024))} MB.`);
      return;
    }
    const controller = new AbortController();
    active.current?.abort();
    active.current = controller;
    setBusy(true);
    onUploading(true);
    setStatus("Uploading " + file.name + "…");
    try {
      const data = new FormData();
      data.set("file", file);
      data.set("upload_preset", preset);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/auto/upload`, {
        method: "POST", body: data, signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || !webUrl(result.secure_url)) throw new Error(result.error?.message || "The upload failed.");
      const kind = mediaType(file, result.resource_type);
      if (field.accept === "image" && kind !== "image") throw new Error("Choose an image for this field.");
      onChange(result.secure_url, kind);
      setStatus(file.name + " uploaded.");
    } catch (error) {
      if (!controller.signal.aborted) setStatus(error instanceof TypeError ? "Upload failed. Check the connection and try again." : error.message);
    } finally {
      if (!controller.signal.aborted) {
        active.current = null;
        setBusy(false);
        onUploading(false);
      }
    }
  }
  return (
    <div className="upload-field">
      <label htmlFor={urlId}>{field.label} URL</label>
      <input id={urlId} name={field.name} inputMode="url" value={value} maxLength={4096} required={field.required}
        disabled={busy} onChange={(event) => onChange(event.target.value)} />
      <label htmlFor={fileId} className="file-label">Upload {field.accept === "image" ? "an image" : "an image, audio, or video"}</label>
      <input id={fileId} type="file" disabled={busy || !cloud || !preset}
        accept={field.accept === "image" ? "image/*" : "image/*,audio/*,video/*,.mp3,.wav,.mp4"} onChange={upload} />
      <p className="field-note" role="status">{status || ((!cloud || !preset) && "Cloudinary uploads need a cloud name and unsigned upload preset. You can enter a media URL above.")}</p>
    </div>
  );
}
