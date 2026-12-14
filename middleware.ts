import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { legacyRedirect } from "@/lib/legacyRedirects";

export function middleware(request: NextRequest) {
  const destination = legacyRedirect(request.nextUrl.pathname);
  if (!destination) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = destination;
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
