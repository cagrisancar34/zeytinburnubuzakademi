const DEFAULT_SITE_URL = "http://localhost:3000";

export type SupabasePublicEnv = {
  url: string;
  anonKey: string;
};

export type SupabaseServiceEnv = SupabasePublicEnv & {
  serviceRoleKey: string;
};

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

export function getSiteUrl() {
  return trimTrailingSlash(process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL);
}

export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return {
    url: trimTrailingSlash(url),
    anonKey,
  };
}

export function requireSupabasePublicEnv() {
  const env = getSupabasePublicEnv();

  if (!env) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY for Supabase auth.",
    );
  }

  return env;
}

export function getSupabaseServiceEnv(): SupabaseServiceEnv | null {
  const publicEnv = getSupabasePublicEnv();
  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ??
    process.env.WEBSITE_SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!publicEnv || !serviceRoleKey) {
    return null;
  }

  return {
    ...publicEnv,
    serviceRoleKey,
  };
}

export function requireSupabaseServiceEnv() {
  const env = getSupabaseServiceEnv();

  if (!env) {
    throw new Error("Missing Supabase service role credentials.");
  }

  return env;
}

export function getStoragePublicBaseUrl(bucketId = "website-media") {
  const env = getSupabasePublicEnv();

  if (!env) {
    return null;
  }

  return `${env.url}/storage/v1/object/public/${bucketId}`;
}
