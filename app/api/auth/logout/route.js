import { NextResponse } from "next/server";
import { COOKIE_NAME, cookieOptions } from "../../../../lib/auth";
import { checkOrigin, errorResponse } from "../../../../lib/api";

export async function POST(request) {
  try {
    checkOrigin(request);
    const response = new NextResponse(null, {
      status: 303, headers: { Location: "/admin/login", "Cache-Control": "no-store" },
    });
    response.cookies.set(COOKIE_NAME, "", { ...cookieOptions, maxAge: 0 });
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
