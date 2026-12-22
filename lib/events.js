const MONTHS = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

function validUtcDateMs(year, monthIndex, day) {
  if (!Number.isInteger(year) || !Number.isInteger(monthIndex) || !Number.isInteger(day)) return null;
  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) return null;
  const ms = Date.UTC(year, monthIndex, day);
  const date = new Date(ms);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== monthIndex ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return ms;
}

export function parseEventDateMs(value) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!text) return null;

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  if (iso) {
    return validUtcDateMs(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  }

  const dmy = /^(\d{1,2})(?:st|nd|rd|th)?[\s,.-]+([a-zA-Z]+)\.?[\s,.-]+(\d{4})$/.exec(text);
  if (dmy) {
    const monthIndex = MONTHS[dmy[2].toLowerCase()];
    if (monthIndex === undefined) return null;
    return validUtcDateMs(Number(dmy[3]), monthIndex, Number(dmy[1]));
  }

  const mdy = /^([a-zA-Z]+)\.?[\s,.-]+(\d{1,2})(?:st|nd|rd|th)?[\s,.-]+(\d{4})$/.exec(text);
  if (mdy) {
    const monthIndex = MONTHS[mdy[1].toLowerCase()];
    if (monthIndex === undefined) return null;
    return validUtcDateMs(Number(mdy[3]), monthIndex, Number(mdy[2]));
  }

  return null;
}

function createdAtMs(value) {
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string" && value.trim()) {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

export function sortEventsByDateDesc(events) {
  if (!Array.isArray(events)) return [];
  return [...events].sort((a, b) => {
    const aDate = parseEventDateMs(a?.event_date);
    const bDate = parseEventDateMs(b?.event_date);
    if (aDate !== null && bDate !== null && aDate !== bDate) return bDate - aDate;
    if (aDate !== null && bDate === null) return -1;
    if (aDate === null && bDate !== null) return 1;

    const aCreated = createdAtMs(a?.created_at);
    const bCreated = createdAtMs(b?.created_at);
    if (aCreated !== null && bCreated !== null && aCreated !== bCreated) return bCreated - aCreated;
    if (aCreated !== null && bCreated === null) return -1;
    if (aCreated === null && bCreated !== null) return 1;

    return (Number(b?.id) || 0) - (Number(a?.id) || 0);
  });
}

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
