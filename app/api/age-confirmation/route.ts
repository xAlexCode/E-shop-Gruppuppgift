import { NextResponse } from "next/server";

export function POST() {
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set("age_ok", "1", {
    maxAge: 30 * 24 * 60 * 60,
    path: "/",
    httpOnly: true,
    sameSite: "lax",
  });
  return response;
}
