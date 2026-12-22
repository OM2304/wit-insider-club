export function eventSlug(event) {
  const id = Number(event?.id);
  const safeTitle = String(event?.title ?? "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${id}-${safeTitle || "event"}`;
}

export function parseEventId(slug) {
  if (typeof slug !== "string") return null;
  const match = /^([1-9]\d*)(?:-|$)/.exec(slug);
  if (!match) return null;
  const id = Number(match[1]);
  if (!Number.isSafeInteger(id) || id > 2147483647) return null;
  return id;
}
