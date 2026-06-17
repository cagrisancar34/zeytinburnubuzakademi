"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  canWriteResource,
  getOperationResource,
} from "@/lib/operations/config";
import { parseResourcePayload } from "@/lib/operations/repository";
import { requireAuthenticatedProfile } from "@/lib/auth";

function normalizeValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export async function upsertOperationRecordAction(formData: FormData) {
  const resourceKey = normalizeValue(formData.get("resource"));
  const id = normalizeValue(formData.get("id"));
  const auth = await requireAuthenticatedProfile(`/admin-panel/${resourceKey}`);
  const resource = getOperationResource(resourceKey);

  if (!resource || !canWriteResource(resource, auth.profile)) {
    redirect("/admin-panel?error=Bu kayit icin yazma yetkiniz yok.");
  }

  const payload = parseResourcePayload(resource, formData, auth.profile);
  const { error } = id
    ? await auth.supabase.from(resource.table).update(payload).eq("id", id)
    : await auth.supabase.from(resource.table).insert(payload);

  if (error) {
    redirect(
      `/admin-panel/${resource.key}?error=${encodeURIComponent(error.message)}`,
    );
  }

  revalidatePath("/admin-panel");
  revalidatePath(`/admin-panel/${resource.key}`);
  redirect(`/admin-panel/${resource.key}?message=${encodeURIComponent("Kayit guncellendi.")}`);
}

export async function deleteOperationRecordAction(formData: FormData) {
  const resourceKey = normalizeValue(formData.get("resource"));
  const id = normalizeValue(formData.get("id"));
  const auth = await requireAuthenticatedProfile(`/admin-panel/${resourceKey}`);
  const resource = getOperationResource(resourceKey);

  if (!resource || !canWriteResource(resource, auth.profile) || !id) {
    redirect("/admin-panel?error=Bu kaydi silme yetkiniz yok.");
  }

  const { error } = await auth.supabase.from(resource.table).delete().eq("id", id);

  if (error) {
    redirect(
      `/admin-panel/${resource.key}?error=${encodeURIComponent(error.message)}`,
    );
  }

  revalidatePath("/admin-panel");
  revalidatePath(`/admin-panel/${resource.key}`);
  redirect(`/admin-panel/${resource.key}?message=${encodeURIComponent("Kayit silindi.")}`);
}
