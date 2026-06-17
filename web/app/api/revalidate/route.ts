import { revalidatePath, revalidateTag } from "next/cache";

const DEFAULT_PATHS = [
  "/",
  "/en",
  "/kurumsal",
  "/branslar",
  "/medya",
  "/iletisim",
  "/en/about",
  "/en/branches",
  "/en/media",
  "/en/contact",
];

function normalizePaths(paths: unknown): string[] {
  if (!Array.isArray(paths)) {
    return DEFAULT_PATHS;
  }

  const filtered = paths
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);

  return filtered.length ? filtered : DEFAULT_PATHS;
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  let payload: Record<string, unknown> = {};

  if (contentType.includes("application/json")) {
    payload = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  } else if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await request.formData();
    payload = Object.fromEntries(formData.entries());
  }

  const secret =
    typeof payload.secret === "string"
      ? payload.secret
      : request.headers.get("x-revalidate-secret");

  if (!process.env.WEBSITE_REVALIDATE_SECRET) {
    return Response.json(
      {
        revalidated: false,
        reason: "WEBSITE_REVALIDATE_SECRET is not configured.",
      },
      { status: 500 },
    );
  }

  if (secret !== process.env.WEBSITE_REVALIDATE_SECRET) {
    return Response.json(
      {
        revalidated: false,
        reason: "Invalid secret.",
      },
      { status: 401 },
    );
  }

  const locale = payload.locale === "en" || payload.locale === "tr" ? payload.locale : null;
  const paths = normalizePaths(payload.paths);

  revalidateTag("site", "max");
  revalidateTag("site-tr", "max");
  revalidateTag("site-en", "max");

  if (locale) {
    revalidateTag(`site-${locale}`, "max");
  }

  for (const path of paths) {
    revalidatePath(path);
  }

  return Response.json({
    revalidated: true,
    locale,
    paths,
    timestamp: new Date().toISOString(),
  });
}
