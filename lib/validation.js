import "server-only";
import { handleUrl, instagramUrl, webUrl } from "./media";

export class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function readFields(fields, body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new InputError("Send a JSON object.");
  if (Object.keys(body).some((key) => !fields.some((field) => field.name === key))) {
    throw new InputError("The form contains an unknown field.");
  }
  const record = {};
  for (const field of fields) {
    if (partial && !Object.hasOwn(body, field.name)) continue;
    let value = body[field.name] ?? field.initial ?? "";
    if (field.type === "checkbox") {
      if (typeof value !== "boolean") throw new InputError(`Choose a value for ${field.label}.`);
    } else if (field.type === "rating") {
      if (![1, 2, 3, 4, 5, "1", "2", "3", "4", "5"].includes(value)) throw new InputError("Choose a rating from 1 to 5.");
      value = Number(value);
    } else {
      if (typeof value !== "string") throw new InputError(`Check ${field.label}.`);
      value = value.trim();
      const isUrl = ["upload", "url", "instagram"].includes(field.type);
      const limit = field.max ?? (isUrl ? 4096 : 200);
      if (field.required && !value) throw new InputError(`${field.label} is required.`);
      if (value.length > limit) throw new InputError(`${field.label} must be ${limit} characters or fewer.`);
      if (field.options && !field.options.includes(value)) throw new InputError(`Choose a listed ${field.label.toLowerCase()}.`);
      if (value && isUrl) {
        value = field.type === "instagram" ? instagramUrl(value) : webUrl(value, true);
        if (!value) throw new InputError(`Enter a valid ${field.label}.`);
      }
      if (value && field.type === "handle") {
        if (!handleUrl(value)) throw new InputError("Enter a valid Instagram handle.");
        value = value.replace(/^@/, "");
      }
    }
    record[field.name] = value;
  }
  if (!Object.keys(record).length) throw new InputError("Choose at least one field to update.");
  return record;
}
