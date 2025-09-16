import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import {
  AUTH_BASE_PATH,
  SESSION_KEY,
  SIGNIN_PATH,
  BASE_PATH,
} from "@/constants";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const session = request.cookies.get(SESSION_KEY);

  // Allow access to AUTH pages without redirect loop
  const isAuthPath = pathname.startsWith(AUTH_BASE_PATH);
  const isBasePath = pathname === BASE_PATH;

  if (!session && !isAuthPath) {
    // Unauthenticated → redirect to sign-in
    return NextResponse.redirect(new URL(SIGNIN_PATH, request.url));
  }

  if (session && isAuthPath && !isBasePath) {
    // Authenticated but on sign-in → redirect to base
    return NextResponse.redirect(new URL(BASE_PATH, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|robots.txt).*)"],
};
