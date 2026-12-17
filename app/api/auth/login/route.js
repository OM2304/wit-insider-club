import { NextResponse } from "next/server";
import { COOKIE_NAME, cookieOptions, credentialsMatch, loginConfigured, signSession } from "../../../../lib/auth";
import { errorResponse, readJson } from "../../../../lib/api";
import { InputError } from "../../../../lib/validation";

export async function POST(request) {
  try {
    const body = await readJson(request);
    if (!loginConfigured()) throw new InputError("Admin sign-in is unavailable.", 503);
    if (!credentialsMatch(body?.email, body?.password)) throw new InputError("Email or password is incorrect.", 401);
    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(COOKIE_NAME, await signSession(), cookieOptions);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
