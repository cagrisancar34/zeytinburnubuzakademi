import "server-only";

import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AppRole = "admin" | "antrenor" | "sporcu";
export type FinanceAccess = "none" | "read" | "write";

type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: AppRole | null;
  finance_access: FinanceAccess | null;
  staff_id: string | null;
  athlete_id: string | null;
  locale: string | null;
};

export type AppProfile = {
  id: string;
  email: string;
  fullName: string;
  role: AppRole;
  financeAccess: FinanceAccess;
  staffId: string | null;
  athleteId: string | null;
  locale: "tr" | "en";
};

export function sanitizeNextPath(value: string | null | undefined, fallback = "/admin-panel") {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  return value;
}

export function buildLoginPath(nextPath = "/admin-panel") {
  const next = sanitizeNextPath(nextPath);
  return `/login?next=${encodeURIComponent(next)}`;
}

function normalizeProfile(user: User, profile: ProfileRow | null): AppProfile {
  const fallbackName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : typeof user.user_metadata?.name === "string"
        ? user.user_metadata.name
        : user.email?.split("@")[0] ?? "Kullanici";

  return {
    id: user.id,
    email: profile?.email ?? user.email ?? "",
    fullName: profile?.full_name ?? fallbackName,
    role: profile?.role ?? "sporcu",
    financeAccess: profile?.finance_access ?? "none",
    staffId: profile?.staff_id ?? null,
    athleteId: profile?.athlete_id ?? null,
    locale: profile?.locale === "en" ? "en" : "tr",
  };
}

export function isAdmin(profile: AppProfile | null) {
  return profile?.role === "admin";
}

export function isCoach(profile: AppProfile | null) {
  return profile?.role === "antrenor";
}

export function isAthlete(profile: AppProfile | null) {
  return profile?.role === "sporcu";
}

export function canManageOperations(profile: AppProfile | null) {
  return profile?.role === "admin" || profile?.role === "antrenor";
}

export function canManageSiteContent(profile: AppProfile | null) {
  return profile?.role === "admin";
}

export function hasFinanceReadAccess(profile: AppProfile | null) {
  if (!profile) {
    return false;
  }

  return profile.financeAccess === "read" || profile.financeAccess === "write";
}

export function hasFinanceWriteAccess(profile: AppProfile | null) {
  return profile?.financeAccess === "write";
}

export async function getCurrentAuthContext() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      supabase,
      user: null,
      profile: null,
    };
  }

  const { data } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, finance_access, staff_id, athlete_id, locale")
    .eq("id", user.id)
    .maybeSingle();

  return {
    supabase,
    user,
    profile: normalizeProfile(user, (data as ProfileRow | null) ?? null),
  };
}

export async function requireAuthenticatedProfile(nextPath = "/admin-panel") {
  const auth = await getCurrentAuthContext();

  if (!auth.user) {
    redirect(buildLoginPath(nextPath));
  }

  return auth as {
    supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
    user: User;
    profile: AppProfile;
  };
}
