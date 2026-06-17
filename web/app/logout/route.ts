import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const supabase = await createSupabaseServerClient();

  await supabase.auth.signOut();

  const destination = new URL("/login", requestUrl.origin);
  destination.searchParams.set("message", "Oturum kapatildi.");
  return NextResponse.redirect(destination);
}
