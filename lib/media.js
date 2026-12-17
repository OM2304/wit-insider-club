export const GENRES = ["painting", "singing", "poetry"];
export const MEDIA_TYPES = ["image", "video", "audio"];
export const CLUB_INSTAGRAM = "https://www.instagram.com/wit_insider_club/";

export function webUrl(value, local = false) {
  if (typeof value !== "string" || !value || /[\\\s\u0000-\u001f]/u.test(value)) return "";
  if (local && value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

export function instagramUrl(value) {
  const href = webUrl(value);
  if (!href) return "";
  const host = new URL(href).hostname;
  return ["instagram.com", "www.instagram.com", "m.instagram.com"].includes(host) ? href : "";
}

export function handleUrl(handle) {
  const name = typeof handle === "string" ? handle.replace(/^@/, "") : "";
  return /^[a-z0-9._]{1,30}$/i.test(name) ? `https://www.instagram.com/${name}/` : "";
}

export function videoEmbed(value) {
  const href = webUrl(value);
  if (!href) return "";
  const { hostname, pathname, searchParams } = new URL(href);
  const parts = pathname.split("/").filter(Boolean);
  let id;
  if (hostname === "youtu.be") id = parts[0];
  if (["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(hostname)) {
    id = parts[0] === "watch" ? searchParams.get("v") : ["embed", "shorts", "live"].includes(parts[0]) && parts[1];
  }
  if (typeof id === "string" && /^[\w-]{11}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
  if (["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(hostname) && /^\d+$/.test(parts.at(-1))) {
    return `https://player.vimeo.com/video/${parts.at(-1)}`;
  }
  return "";
}
