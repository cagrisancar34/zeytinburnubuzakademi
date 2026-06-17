import { notFound } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { ResourcePage } from "@/components/admin/resource-page";
import { requireAuthenticatedProfile } from "@/lib/auth";
import { getResourcePageSnapshot } from "@/lib/operations/repository";

type Params = Promise<{ resource: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function getSingleValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function AdminResourcePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ resource }, resolvedSearchParams, auth] = await Promise.all([
    params,
    searchParams,
    requireAuthenticatedProfile("/admin-panel"),
  ]);

  const snapshot = await getResourcePageSnapshot(resource, auth.profile);

  if (!snapshot) {
    notFound();
  }

  const error = getSingleValue(resolvedSearchParams.error);
  const message = getSingleValue(resolvedSearchParams.message);

  return (
    <AdminShell
      currentPath={`/admin-panel/${resource}`}
      error={error}
      message={message}
      profile={auth.profile}
    >
      <ResourcePage
        canWrite={snapshot.canWrite}
        options={snapshot.options}
        profile={auth.profile}
        resource={snapshot.resource}
        rows={snapshot.rows}
      />
    </AdminShell>
  );
}
