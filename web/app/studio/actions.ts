"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

import { canManageSiteContent, requireAuthenticatedProfile } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type SupportedLocale = "tr" | "en";

type JsonRecord = Record<string, unknown>;

type Metric = {
  value: string;
  label: string;
};

type InfoCard = {
  title: string;
  copy: string;
};

type SocialLink = {
  label: string;
  href: string;
};

type FooterLine = {
  label: string;
  href?: string;
};

type FooterColumn = {
  title: string;
  type: "text" | "link";
  lines: FooterLine[];
};

type ExistingRow = {
  id?: string;
  payload?: unknown;
  sort_order?: number | null;
};

type CmsClient = Awaited<ReturnType<typeof createSupabaseServerClient>>;

async function getAdminClient() {
  const auth = await requireAuthenticatedProfile("/admin-panel/site");

  if (!canManageSiteContent(auth.profile)) {
    redirect("/admin-panel?error=Public CMS sadece admin rolune acik.");
  }

  return auth.supabase;
}

function normalizeLocale(value: FormDataEntryValue | null): SupportedLocale {
  return value === "en" ? "en" : "tr";
}

function normalizeString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeInteger(value: FormDataEntryValue | null, fallback = 0) {
  const normalized = Number.parseInt(normalizeString(value), 10);

  return Number.isFinite(normalized) ? normalized : fallback;
}

function parseJsonRecord(value: unknown, fallback: JsonRecord = {}) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as JsonRecord;
  }

  if (typeof value !== "string" || value.trim() === "") {
    return fallback;
  }

  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as JsonRecord)
      : fallback;
  } catch {
    return fallback;
  }
}

function splitLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function splitPipeLine(line: string) {
  return line
    .split("|")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0);
}

function parseSimpleList(value: string) {
  return splitLines(value);
}

function parseMetricLines(value: string): Metric[] {
  return splitLines(value)
    .map((line) => {
      const [metricValue, ...labelParts] = splitPipeLine(line);
      return {
        value: metricValue ?? "",
        label: labelParts.join(" | "),
      };
    })
    .filter((item) => item.value || item.label);
}

function parseCardLines(value: string): InfoCard[] {
  return splitLines(value)
    .map((line) => {
      const [title, ...copyParts] = splitPipeLine(line);
      return {
        title: title ?? "",
        copy: copyParts.join(" | "),
      };
    })
    .filter((item) => item.title || item.copy);
}

function parseSocialLinks(value: string): SocialLink[] {
  return splitLines(value)
    .map((line) => {
      const [label, ...hrefParts] = splitPipeLine(line);
      return {
        label: label ?? "",
        href: hrefParts.join(" | "),
      };
    })
    .filter((item) => item.label || item.href);
}

function parseFooterTextLines(value: string): FooterLine[] {
  return splitLines(value).map((line) => ({ label: line }));
}

function parseFooterLinkLines(value: string): FooterLine[] {
  return splitLines(value)
    .map((line) => {
      const [label, ...hrefParts] = splitPipeLine(line);
      return {
        label: label ?? "",
        href: hrefParts.join(" | "),
      };
    })
    .filter((item) => item.label || item.href);
}

function parseFixtureItems(value: string) {
  return splitLines(value)
    .map((line, index) => {
      const [date, time, home, away, location, ...noteParts] = splitPipeLine(line);
      return {
        id: `fixture-item-${index + 1}`,
        date: date ?? "",
        time: time ?? "",
        home: home ?? "",
        away: away ?? "",
        location: location ?? "",
        note: noteParts.join(" | "),
      };
    })
    .filter((item) => item.date || item.time || item.home || item.away || item.location || item.note);
}

function parseStandingColumns(value: string) {
  return splitPipeLine(value);
}

function parseStandingRows(value: string) {
  return splitLines(value).map((line) => splitPipeLine(line));
}

function localePaths(locale: SupportedLocale) {
  if (locale === "en") {
    return ["/en", "/en/about", "/en/branches", "/en/media", "/en/contact"];
  }

  return ["/", "/kurumsal", "/branslar", "/medya", "/iletisim"];
}

function refreshSite(locale: SupportedLocale) {
  revalidateTag("site", "max");
  revalidateTag(`site-${locale}`, "max");
  revalidatePath("/admin-panel");
  revalidatePath("/admin-panel/site");

  for (const path of localePaths(locale)) {
    revalidatePath(path);
  }
}

async function getExistingRow(
  client: CmsClient,
  table: string,
  filters: Record<string, string>,
) {
  let query = client.from(table).select("id, payload, sort_order");

  for (const [column, value] of Object.entries(filters)) {
    query = query.eq(column, value);
  }

  const { data } = await query.order("sort_order", { ascending: true }).limit(1).maybeSingle();
  return (data ?? null) as ExistingRow | null;
}

function buildSettingsPayload(
  formData: FormData,
  locale: SupportedLocale,
  existingPayload: JsonRecord,
) {
  if (formData.has("payload_json")) {
    return parseJsonRecord(normalizeString(formData.get("payload_json")), existingPayload);
  }

  const addressTitle =
    normalizeString(formData.get("footer_address_title")) || (locale === "tr" ? "Adres" : "Address");
  const linksTitle =
    normalizeString(formData.get("footer_links_title")) ||
    (locale === "tr" ? "Baglantilar" : "Navigation");

  const footerColumns: FooterColumn[] = [
    {
      title: addressTitle,
      type: "text",
      lines: parseFooterTextLines(normalizeString(formData.get("footer_address_text"))),
    },
    {
      title: linksTitle,
      type: "link",
      lines: parseFooterLinkLines(normalizeString(formData.get("footer_links_text"))),
    },
  ];

  return {
    ...existingPayload,
    announcement: normalizeString(formData.get("announcement")),
    brandLabel: normalizeString(formData.get("brand_label")),
    secondaryCtaLabel: normalizeString(formData.get("secondary_cta_label")),
    secondaryCtaHref: normalizeString(formData.get("secondary_cta_href")),
    socialLinks: parseSocialLinks(normalizeString(formData.get("social_links_text"))),
    footerColumns,
    metrics: parseMetricLines(normalizeString(formData.get("metrics_text"))),
    infoCards: parseCardLines(normalizeString(formData.get("info_cards_text"))),
    copyright: normalizeString(formData.get("copyright")),
  };
}

function buildHeroPayload(formData: FormData, existingPayload: JsonRecord) {
  if (formData.has("payload_json")) {
    return parseJsonRecord(normalizeString(formData.get("payload_json")), existingPayload);
  }

  return {
    ...existingPayload,
    highlights: parseSimpleList(normalizeString(formData.get("highlights_text"))),
  };
}

function buildPageBlockPayload(formData: FormData, existingPayload: JsonRecord) {
  if (formData.has("payload_json")) {
    return parseJsonRecord(normalizeString(formData.get("payload_json")), existingPayload);
  }

  const payload: JsonRecord = {
    ...existingPayload,
  };

  if (formData.has("list_text")) {
    payload.list = parseSimpleList(normalizeString(formData.get("list_text")));
  }

  if (formData.has("metrics_text")) {
    payload.metrics = parseMetricLines(normalizeString(formData.get("metrics_text")));
  }

  if (formData.has("cards_text")) {
    payload.cards = parseCardLines(normalizeString(formData.get("cards_text")));
  }

  return payload;
}

function buildFixturePayload(formData: FormData, existingPayload: JsonRecord) {
  return {
    ...existingPayload,
    items: parseFixtureItems(normalizeString(formData.get("items_text"))),
  };
}

function buildStandingPayload(formData: FormData, existingPayload: JsonRecord) {
  return {
    ...existingPayload,
    columns: parseStandingColumns(normalizeString(formData.get("columns_text"))),
    rows: parseStandingRows(normalizeString(formData.get("rows_text"))),
  };
}

export async function saveStudioSettings(formData: FormData) {
  const client = await getAdminClient();

  const locale = normalizeLocale(formData.get("locale"));
  const slug = "global";
  const publishedAt = new Date().toISOString();
  const existing = await getExistingRow(client, "site_settings", { locale, slug });
  const payload = buildSettingsPayload(
    formData,
    locale,
    parseJsonRecord(existing?.payload, {}),
  );

  const updatePayload = {
    title: normalizeString(formData.get("title")),
    subtitle: normalizeString(formData.get("subtitle")),
    excerpt: normalizeString(formData.get("excerpt")),
    body: normalizeString(formData.get("body")),
    cta_label: normalizeString(formData.get("cta_label")),
    cta_href: normalizeString(formData.get("cta_href")),
    label: normalizeString(formData.get("label")),
    href: normalizeString(formData.get("href")),
    media_url: normalizeString(formData.get("media_url")),
    seo_title: normalizeString(formData.get("seo_title")),
    seo_description: normalizeString(formData.get("seo_description")),
    payload,
    status: "published" as const,
    published_at: publishedAt,
  };

  if (existing?.id) {
    await client.from("site_settings").update(updatePayload).eq("id", existing.id);
  } else {
    await client.from("site_settings").insert({
      locale,
      slug,
      sort_order: 0,
      ...updatePayload,
    });
  }

  refreshSite(locale);
}

export async function saveStudioHero(formData: FormData) {
  const client = await getAdminClient();

  const locale = normalizeLocale(formData.get("locale"));
  const slug = normalizeString(formData.get("slug")) || "main-hero";
  const publishedAt = new Date().toISOString();
  const existing = await getExistingRow(client, "site_hero_slides", { locale, slug });
  const payload = buildHeroPayload(formData, parseJsonRecord(existing?.payload, {}));
  const sortOrder = normalizeInteger(formData.get("sort_order"), existing?.sort_order ?? 0);

  const updatePayload = {
    label: normalizeString(formData.get("label")),
    title: normalizeString(formData.get("title")),
    subtitle: normalizeString(formData.get("subtitle")),
    excerpt: normalizeString(formData.get("excerpt")),
    cta_label: normalizeString(formData.get("cta_label")),
    cta_href: normalizeString(formData.get("cta_href")),
    media_url: normalizeString(formData.get("media_url")),
    media_alt: normalizeString(formData.get("media_alt")),
    payload,
    status: "published" as const,
    published_at: publishedAt,
  };

  if (existing?.id) {
    await client
      .from("site_hero_slides")
      .update({ ...updatePayload, sort_order: sortOrder })
      .eq("id", existing.id);
  } else {
    await client.from("site_hero_slides").insert({
      locale,
      slug,
      sort_order: sortOrder,
      ...updatePayload,
    });
  }

  refreshSite(locale);
}

export async function saveStudioNewsItem(formData: FormData) {
  const client = await getAdminClient();

  const locale = normalizeLocale(formData.get("locale"));
  const slug = normalizeString(formData.get("slug")) || "news-1";
  const publishedAt = new Date().toISOString();
  const existing = await getExistingRow(client, "site_news", { locale, slug });
  const sortOrder = normalizeInteger(formData.get("sort_order"), existing?.sort_order ?? 0);

  const updatePayload = {
    category_name: normalizeString(formData.get("category_name")),
    featured: formData.has("featured"),
    title: normalizeString(formData.get("title")),
    subtitle: normalizeString(formData.get("subtitle")),
    excerpt: normalizeString(formData.get("excerpt")),
    body: normalizeString(formData.get("body")),
    media_url: normalizeString(formData.get("media_url")),
    media_alt: normalizeString(formData.get("media_alt")),
    seo_title: normalizeString(formData.get("seo_title")),
    seo_description: normalizeString(formData.get("seo_description")),
    status: "published" as const,
    published_at: publishedAt,
  };

  if (existing?.id) {
    await client
      .from("site_news")
      .update({ ...updatePayload, sort_order: sortOrder })
      .eq("id", existing.id);
  } else {
    await client.from("site_news").insert({
      locale,
      slug,
      sort_order: sortOrder,
      ...updatePayload,
    });
  }

  refreshSite(locale);
}

export async function saveStudioFeaturedNews(formData: FormData) {
  return saveStudioNewsItem(formData);
}

export async function saveStudioBranch(formData: FormData) {
  const client = await getAdminClient();

  const locale = normalizeLocale(formData.get("locale"));
  const slug = normalizeString(formData.get("slug")) || "branch-1";
  const publishedAt = new Date().toISOString();
  const existing = await getExistingRow(client, "site_branches", { locale, slug });
  const sortOrder = normalizeInteger(formData.get("sort_order"), existing?.sort_order ?? 0);

  const updatePayload = {
    title: normalizeString(formData.get("title")),
    subtitle: normalizeString(formData.get("subtitle")),
    excerpt: normalizeString(formData.get("excerpt")),
    body: normalizeString(formData.get("body")),
    href: normalizeString(formData.get("href")),
    cta_label: normalizeString(formData.get("cta_label")),
    cta_href: normalizeString(formData.get("cta_href")),
    icon_name: normalizeString(formData.get("icon_name")),
    meta_label: normalizeString(formData.get("meta_label")),
    media_url: normalizeString(formData.get("media_url")),
    media_alt: normalizeString(formData.get("media_alt")),
    seo_title: normalizeString(formData.get("seo_title")),
    seo_description: normalizeString(formData.get("seo_description")),
    status: "published" as const,
    published_at: publishedAt,
  };

  if (existing?.id) {
    await client
      .from("site_branches")
      .update({ ...updatePayload, sort_order: sortOrder })
      .eq("id", existing.id);
  } else {
    await client.from("site_branches").insert({
      locale,
      slug,
      sort_order: sortOrder,
      ...updatePayload,
    });
  }

  refreshSite(locale);
}

export async function saveStudioFixtureGroup(formData: FormData) {
  const client = await getAdminClient();

  const locale = normalizeLocale(formData.get("locale"));
  const slug = normalizeString(formData.get("slug")) || "fixture-group-1";
  const publishedAt = new Date().toISOString();
  const existing = await getExistingRow(client, "site_fixture_groups", { locale, slug });
  const sortOrder = normalizeInteger(formData.get("sort_order"), existing?.sort_order ?? 0);
  const payload = buildFixturePayload(formData, parseJsonRecord(existing?.payload, {}));

  const updatePayload = {
    title: normalizeString(formData.get("title")),
    subtitle: normalizeString(formData.get("subtitle")),
    tab_label: normalizeString(formData.get("tab_label")),
    payload,
    status: "published" as const,
    published_at: publishedAt,
  };

  if (existing?.id) {
    await client
      .from("site_fixture_groups")
      .update({ ...updatePayload, sort_order: sortOrder })
      .eq("id", existing.id);
  } else {
    await client.from("site_fixture_groups").insert({
      locale,
      slug,
      sort_order: sortOrder,
      ...updatePayload,
    });
  }

  refreshSite(locale);
}

export async function saveStudioStandingGroup(formData: FormData) {
  const client = await getAdminClient();

  const locale = normalizeLocale(formData.get("locale"));
  const slug = normalizeString(formData.get("slug")) || "standing-group-1";
  const publishedAt = new Date().toISOString();
  const existing = await getExistingRow(client, "site_standings_groups", { locale, slug });
  const sortOrder = normalizeInteger(formData.get("sort_order"), existing?.sort_order ?? 0);
  const payload = buildStandingPayload(formData, parseJsonRecord(existing?.payload, {}));

  const updatePayload = {
    title: normalizeString(formData.get("title")),
    subtitle: normalizeString(formData.get("subtitle")),
    tab_label: normalizeString(formData.get("tab_label")),
    payload,
    status: "published" as const,
    published_at: publishedAt,
  };

  if (existing?.id) {
    await client
      .from("site_standings_groups")
      .update({ ...updatePayload, sort_order: sortOrder })
      .eq("id", existing.id);
  } else {
    await client.from("site_standings_groups").insert({
      locale,
      slug,
      sort_order: sortOrder,
      ...updatePayload,
    });
  }

  refreshSite(locale);
}

export async function saveStudioSponsor(formData: FormData) {
  const client = await getAdminClient();

  const locale = normalizeLocale(formData.get("locale"));
  const slug = normalizeString(formData.get("slug")) || "sponsor-1";
  const publishedAt = new Date().toISOString();
  const existing = await getExistingRow(client, "site_sponsors", { locale, slug });
  const sortOrder = normalizeInteger(formData.get("sort_order"), existing?.sort_order ?? 0);

  const updatePayload = {
    title: normalizeString(formData.get("title")),
    subtitle: normalizeString(formData.get("subtitle")),
    media_url: normalizeString(formData.get("media_url")),
    media_alt: normalizeString(formData.get("media_alt")),
    website_url: normalizeString(formData.get("website_url")),
    status: "published" as const,
    published_at: publishedAt,
  };

  if (existing?.id) {
    await client
      .from("site_sponsors")
      .update({ ...updatePayload, sort_order: sortOrder })
      .eq("id", existing.id);
  } else {
    await client.from("site_sponsors").insert({
      locale,
      slug,
      sort_order: sortOrder,
      ...updatePayload,
    });
  }

  refreshSite(locale);
}

export async function saveStudioPageBlock(formData: FormData) {
  const client = await getAdminClient();

  const locale = normalizeLocale(formData.get("locale"));
  const pageSlug = normalizeString(formData.get("page_slug")) || "home";
  const slug = normalizeString(formData.get("slug")) || `${pageSlug}-block-1`;
  const blockKey = normalizeString(formData.get("block_key")) || "content";
  const publishedAt = new Date().toISOString();
  const existing = await getExistingRow(client, "site_page_blocks", {
    locale,
    page_slug: pageSlug,
    slug,
  });
  const sortOrder = normalizeInteger(formData.get("sort_order"), existing?.sort_order ?? 0);
  const payload = buildPageBlockPayload(formData, parseJsonRecord(existing?.payload, {}));

  const updatePayload = {
    title: normalizeString(formData.get("title")),
    subtitle: normalizeString(formData.get("subtitle")),
    excerpt: normalizeString(formData.get("excerpt")),
    body: normalizeString(formData.get("body")),
    cta_label: normalizeString(formData.get("cta_label")),
    cta_href: normalizeString(formData.get("cta_href")),
    media_url: normalizeString(formData.get("media_url")),
    media_alt: normalizeString(formData.get("media_alt")),
    seo_title: normalizeString(formData.get("seo_title")),
    seo_description: normalizeString(formData.get("seo_description")),
    payload,
    block_key: blockKey,
    status: "published" as const,
    published_at: publishedAt,
  };

  if (existing?.id) {
    await client
      .from("site_page_blocks")
      .update({ ...updatePayload, sort_order: sortOrder })
      .eq("id", existing.id);
  } else {
    await client.from("site_page_blocks").insert({
      locale,
      page_slug: pageSlug,
      slug,
      sort_order: sortOrder,
      ...updatePayload,
    });
  }

  refreshSite(locale);
}

export async function saveStudioAboutBlock(formData: FormData) {
  return saveStudioPageBlock(formData);
}
