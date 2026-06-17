import { redirect } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { StudioPage } from "@/components/studio/studio-page";
import { canManageSiteContent, requireAuthenticatedProfile } from "@/lib/auth";
import { getSupabasePublicEnv } from "@/lib/env";
import { getSiteBundle } from "@/lib/site-content";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function getSingleValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function AdminSitePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [auth, resolvedSearchParams, trBundle, enBundle] = await Promise.all([
    requireAuthenticatedProfile("/admin-panel/site"),
    searchParams,
    getSiteBundle("tr"),
    getSiteBundle("en"),
  ]);

  if (!canManageSiteContent(auth.profile)) {
    redirect("/admin-panel?error=Public CMS sadece admin rolune acik.");
  }

  const publicEnv = getSupabasePublicEnv();
  const error = getSingleValue(resolvedSearchParams.error);
  const message = getSingleValue(resolvedSearchParams.message);

  return (
    <AdminShell currentPath="/admin-panel/site" error={error} message={message} profile={auth.profile}>
      <StudioPage
        bundles={[trBundle, enBundle]}
        hasAnonKey={Boolean(publicEnv?.anonKey)}
        hasPublicUrl={Boolean(publicEnv?.url)}
        hasWriteAccess={true}
      />
    </AdminShell>
  );
}
