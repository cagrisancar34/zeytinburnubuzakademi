import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getSupabasePublicEnv } from "@/lib/env";

// Next 16 deprecates middleware in favor of proxy, but OpenNext on Cloudflare
// still requires the edge-compatible middleware file convention for auth gates.
const protectedPrefixes = ["/admin-panel"];
const authRoutes = new Set(["/login", "/reset-password"]);

function isProtectedPath(pathname: string) {
  return protectedPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function sanitizeNextPath(pathname: string, search: string) {
  const fullPath = `${pathname}${search}`;
  return fullPath.startsWith("/") ? fullPath : "/admin-panel";
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/studio") {
    const studioUrl = request.nextUrl.clone();
    studioUrl.pathname = "/admin-panel/site";
    studioUrl.search = "";
    return NextResponse.redirect(studioUrl);
  }

  const env = getSupabasePublicEnv();

  if (!env) {
    if (isProtectedPath(pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("next", sanitizeNextPath(pathname, search));
      loginUrl.searchParams.set("error", "Supabase auth ayarlari eksik.");
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }

        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });

        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtectedPath(pathname) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", sanitizeNextPath(pathname, search));
    return NextResponse.redirect(loginUrl);
  }

  if (authRoutes.has(pathname) && user) {
    const appUrl = request.nextUrl.clone();
    appUrl.pathname = "/admin-panel";
    appUrl.search = "";
    return NextResponse.redirect(appUrl);
  }

  return response;
}

export const config = {
  matcher: ["/admin-panel/:path*", "/login", "/reset-password", "/studio"],
};
