import { NextResponse } from "next/server";

import { sanitizeNextPath } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = sanitizeNextPath(requestUrl.searchParams.get("next"), "/admin-panel");
  const destination = new URL(next, requestUrl.origin);

  if (!code) {
    destination.searchParams.set("error", "Gecersiz dogrulama baglantisi.");
    return NextResponse.redirect(destination);
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    destination.searchParams.set("error", error.message);
  }

  return NextResponse.redirect(destination);
}
