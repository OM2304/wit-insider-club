import "server-only";
import { InputError } from "./validation";

export function checkOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const target = new URL(request.url);
  const host = request.headers.get("host") || target.host;
  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() || target.protocol.slice(0, -1);
  if (origin !== `${protocol}://${host}`) throw new InputError("Request origin is not allowed.", 403);
}

export async function readJson(request) {
  checkOrigin(request);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new InputError("Send JSON with this request.", 415);
  }
  try {
    return await request.json();
  } catch {
    throw new InputError("The request body is invalid.");
  }
}

export function errorResponse(error) {
  if (error instanceof InputError) return Response.json({ error: error.message }, { status: error.status });
  return Response.json({ error: "The request could not be completed. Please try again." }, { status: 503 });
}
