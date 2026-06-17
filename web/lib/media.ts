import { getStoragePublicBaseUrl } from "@/lib/env";

const LEGACY_UPLOADS_SEGMENT = "/wp-content/uploads/";

export function normalizeLegacyUploadPath(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  const normalized = trimmed.replace(/\\/g, "/");
  const segmentIndex = normalized.indexOf(LEGACY_UPLOADS_SEGMENT);

  if (segmentIndex === -1) {
    return null;
  }

  const relativePath = normalized.slice(segmentIndex + LEGACY_UPLOADS_SEGMENT.length);
  return relativePath.replace(/^\/+/, "");
}

export function resolvePublicMediaUrl(value: string, bucketId = "website-media") {
  const trimmed = value.trim();

  if (!trimmed) {
    return trimmed;
  }

  const legacyPath = normalizeLegacyUploadPath(trimmed);

  if (!legacyPath) {
    return trimmed;
  }

  const publicBaseUrl = getStoragePublicBaseUrl(bucketId);

  if (!publicBaseUrl) {
    return `${LEGACY_UPLOADS_SEGMENT}${legacyPath}`;
  }

  return `${publicBaseUrl}/${legacyPath}`;
}
