#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

import { createClient } from "@supabase/supabase-js";

import { loadMysqlDumpTables } from "./lib/mysql-dump.mjs";

const TABLE_COLUMNS = {
  wp_posts: [
    "id",
    "post_author",
    "post_date",
    "post_date_gmt",
    "post_content",
    "post_title",
    "post_excerpt",
    "post_status",
    "comment_status",
    "ping_status",
    "post_password",
    "post_name",
    "to_ping",
    "pinged",
    "post_modified",
    "post_modified_gmt",
    "post_content_filtered",
    "post_parent",
    "guid",
    "menu_order",
    "post_type",
    "post_mime_type",
    "comment_count",
  ],
  wp_postmeta: ["meta_id", "post_id", "meta_key", "meta_value"],
  wp_mcm_branches: ["id", "name", "description", "created_at"],
  wp_mcm_categories: ["id", "name", "description", "age_min", "age_max", "created_at"],
  wp_mcm_clubs: ["id", "name", "location", "logo", "created_at"],
  wp_mcm_staff: ["id", "club_id", "name", "role", "salary", "created_at", "season_id"],
  wp_mcm_athletes: [
    "id",
    "staff_id",
    "category",
    "gender",
    "birthdate",
    "created_at",
    "season_id",
    "club_id",
    "full_name",
    "password",
  ],
  wp_mcm_lessons: [
    "id",
    "club_id",
    "branch_id",
    "category_id",
    "start_date",
    "end_date",
    "days",
    "start_time",
    "end_time",
    "trainer",
    "notes",
    "created_at",
    "title",
  ],
  wp_mcm_sessions: [
    "id",
    "lesson_id",
    "session_date",
    "start_time",
    "end_time",
    "trainer",
    "created_at",
    "date",
    "status",
    "notes",
  ],
  wp_mcm_attendance: [
    "id",
    "session_id",
    "athlete_id",
    "status",
    "note",
    "recorded_by",
    "recorded_at",
    "present",
    "date",
    "created_at",
  ],
  wp_mcm_school_payments: [
    "id",
    "athlete_id",
    "amount",
    "payment_month",
    "total_due",
    "created_at",
    "season_id",
  ],
  wp_mcm_school_payment_prices: ["season_id", "category", "price"],
  wp_mcm_revenues: [
    "id",
    "club_id",
    "amount",
    "currency",
    "description",
    "date",
    "season_id",
    "revenue_type",
    "category_id",
    "created_by",
  ],
  wp_mcm_expenses: [
    "id",
    "club_id",
    "staff_id",
    "amount",
    "description",
    "date",
    "currency",
    "expense_type",
    "created_by",
    "season_id",
  ],
  wp_mcm_seasons: ["id", "name", "start_date", "end_date", "created_at"],
};

function parseArgs(argv) {
  const args = {
    dryRun: false,
    source: path.resolve(process.cwd(), "../app/sql/local.sql"),
    season: "",
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--dry-run") {
      args.dryRun = true;
      continue;
    }

    if (token === "--source") {
      args.source = path.resolve(process.cwd(), argv[index + 1] ?? "");
      index += 1;
      continue;
    }

    if (token === "--season") {
      args.season = argv[index + 1] ?? "";
      index += 1;
    }
  }

  return args;
}

function mapObjects(rows, columns) {
  return rows.map((row) =>
    Object.fromEntries(columns.map((column, index) => [column, row[index] ?? null])),
  );
}

function normalizeString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeNumber(value) {
  const parsed = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
}

function slugify(value) {
  return normalizeString(value)
    .toLocaleLowerCase("tr-TR")
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeCurrency(value) {
  const raw = normalizeString(value);

  if (!raw) {
    return "TRY";
  }

  if (raw === "₺") {
    return "TRY";
  }

  if (raw === "$") {
    return "USD";
  }

  if (raw === "€") {
    return "EUR";
  }

  return raw.toUpperCase();
}

function normalizeGender(value) {
  const raw = normalizeString(value).toLocaleLowerCase("tr-TR");

  if (["erkek", "male", "m"].includes(raw)) {
    return "erkek";
  }

  if (["kadın", "kadin", "female", "f"].includes(raw)) {
    return "kadin";
  }

  if (!raw) {
    return "";
  }

  return "diger";
}

function isZeroDate(value) {
  return normalizeString(value).startsWith("0000-00-00");
}

function normalizeDate(value) {
  const raw = normalizeString(value);

  if (!raw || isZeroDate(raw)) {
    return "";
  }

  return raw.slice(0, 10);
}

function normalizeDateTime(value) {
  const raw = normalizeString(value);

  if (!raw || isZeroDate(raw)) {
    return "";
  }

  return raw.includes("T") ? raw : `${raw.replace(" ", "T")}Z`;
}

function currentSeasonLabel(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;
  return month >= 8 ? `${year}/${year + 1}` : `${year - 1}/${year}`;
}

function seasonWindowFromLabel(label) {
  const match = normalizeSeasonLabel(label).match(/^(\d{4})\/(\d{4})$/);

  if (!match) {
    return null;
  }

  const startYear = Number(match[1]);
  const endYear = Number(match[2]);

  return {
    start: `${startYear}-08-01`,
    end: `${endYear}-07-31`,
  };
}

function normalizeSeasonLabel(value) {
  const raw = normalizeString(value);
  const match = raw.match(/(\d{4})\D+(\d{4})/);

  if (match) {
    return `${match[1]}/${match[2]}`;
  }

  return raw;
}

function seasonLabelFromDate(value) {
  const normalized = normalizeDate(value);

  if (!normalized) {
    return "";
  }

  const [yearText, monthText] = normalized.split("-");
  const year = Number(yearText);
  const month = Number(monthText);

  if (!Number.isFinite(year) || !Number.isFinite(month)) {
    return "";
  }

  return month >= 8 ? `${year}/${year + 1}` : `${year - 1}/${year}`;
}

function matchesSeason(value, seasonLabel) {
  const normalized = normalizeSeasonLabel(value);

  if (!normalized) {
    return false;
  }

  return normalized === seasonLabel;
}

function dateWithinSeason(dateValue, seasonLabel) {
  const date = normalizeDate(dateValue);
  const window = seasonWindowFromLabel(seasonLabel);

  if (!date || !window) {
    return false;
  }

  return date >= window.start && date <= window.end;
}

function parsePhpStringArray(value) {
  const matches = [...normalizeString(value).matchAll(/s:\d+:"([^"]*)"/g)];
  return matches.map((match) => match[1]);
}

function parsePhpAttendanceMap(value) {
  return [...normalizeString(value).matchAll(/i:(\d+);s:\d+:"([^"]*)"/g)].map((match) => ({
    athleteId: match[1],
    flag: match[2],
  }));
}

function buildMetaIndex(metaRows) {
  const index = new Map();

  for (const row of metaRows) {
    const postId = String(row.post_id);
    const key = normalizeString(row.meta_key);

    if (!index.has(postId)) {
      index.set(postId, new Map());
    }

    const postMeta = index.get(postId);

    if (!postMeta.has(key)) {
      postMeta.set(key, []);
    }

    postMeta.get(key).push(row.meta_value ?? "");
  }

  return index;
}

function getMetaValues(metaIndex, postId, key) {
  return metaIndex.get(String(postId))?.get(key) ?? [];
}

function getLastMetaValue(metaIndex, postId, key) {
  const values = getMetaValues(metaIndex, postId, key);
  return values.at(-1) ?? "";
}

function groupBy(items, key) {
  return items.reduce((accumulator, item) => {
    const groupKey = item[key];
    const normalizedKey = String(groupKey ?? "");

    if (!accumulator[normalizedKey]) {
      accumulator[normalizedKey] = [];
    }

    accumulator[normalizedKey].push(item);
    return accumulator;
  }, {});
}

function dedupeBy(records, getKey) {
  const map = new Map();

  for (const record of records) {
    const key = getKey(record);

    if (!key || map.has(key)) {
      continue;
    }

    map.set(key, record);
  }

  return [...map.values()];
}

function createNameMap(records) {
  const map = new Map();

  for (const record of records) {
    const name = normalizeString(record.name ?? record.title ?? record.full_name);

    if (name && !map.has(name)) {
      map.set(name, record.id);
    }
  }

  return map;
}

function legacyKey(source, id) {
  return `${source}:${id}`;
}

function summaryRow(label, count) {
  return `${label.padEnd(18, " ")} ${String(count).padStart(4, " ")}`;
}

async function upsertRows(supabase, table, rows) {
  if (!rows.length) {
    return [];
  }

  const { data, error } = await supabase
    .from(table)
    .upsert(rows, {
      onConflict: "legacy_source,legacy_id",
      ignoreDuplicates: false,
    })
    .select("id, legacy_source, legacy_id, name, title, full_name");

  if (error) {
    throw new Error(`${table}: ${error.message}`);
  }

  return data ?? [];
}

async function writeLegacyMap(supabase, table, rows) {
  if (!rows.length) {
    return;
  }

  const payload = rows.map((row) => ({
    source_table: row.legacy_source,
    source_id: row.legacy_id,
    target_table: table,
    target_id: row.id,
    checksum: `${table}:${row.legacy_source}:${row.legacy_id}`,
    payload: {
      label: row.name ?? row.title ?? row.full_name ?? "",
    },
  }));

  const { error } = await supabase.from("legacy_import_map").upsert(payload, {
    onConflict: "source_table,source_id,target_table",
    ignoreDuplicates: false,
  });

  if (error) {
    throw new Error(`legacy_import_map: ${error.message}`);
  }
}

function detectSeasonLabel(seasons, preferredSeason) {
  if (preferredSeason) {
    return normalizeSeasonLabel(preferredSeason);
  }

  const now = new Date().toISOString().slice(0, 10);
  const activeSeason = seasons.find((season) => {
    const startDate = normalizeDate(season.start_date);
    const endDate = normalizeDate(season.end_date);
    return startDate && endDate && now >= startDate && now <= endDate;
  });

  if (activeSeason) {
    return normalizeSeasonLabel(activeSeason.name);
  }

  return currentSeasonLabel();
}

function objectFromRows(rawTables) {
  return Object.fromEntries(
    Object.entries(TABLE_COLUMNS).map(([tableName, columns]) => [
      tableName,
      mapObjects(rawTables[tableName] ?? [], columns),
    ]),
  );
}

function buildClubRecords(state) {
  if (state.wp_mcm_clubs.length) {
    return dedupeBy(
      state.wp_mcm_clubs.map((row) => ({
        legacy_source: "wp_mcm_clubs",
        legacy_id: String(row.id),
        slug: slugify(row.name),
        name: normalizeString(row.name),
        location: normalizeString(row.location),
        logo_url: normalizeString(row.logo),
        notes: "",
        status: "active",
        is_active: true,
      })),
      (record) => slugify(record.name),
    );
  }

  return dedupeBy(
    (state.postsByType.kulup ?? []).map((post) => ({
      legacy_source: "kulup",
      legacy_id: String(post.id),
      slug: slugify(post.post_name || post.post_title),
      name: normalizeString(post.post_title),
      location: normalizeString(
        getLastMetaValue(state.metaIndex, post.id, "adres") ||
          getLastMetaValue(state.metaIndex, post.id, "location") ||
          post.post_excerpt,
      ),
      logo_url: normalizeString(
        getLastMetaValue(state.metaIndex, post.id, "logo") || post.guid,
      ),
      notes: normalizeString(post.post_content),
      status: post.post_status === "publish" ? "active" : "inactive",
      is_active: post.post_status === "publish",
    })),
    (record) => slugify(record.name),
  );
}

function buildProgramCategoryRecords(state, seasonLabel) {
  const fromBranches = state.wp_mcm_branches.map((row) => ({
    legacy_source: "wp_mcm_branches",
    legacy_id: String(row.id),
    slug: slugify(row.name),
    name: normalizeString(row.name),
    branch_name: normalizeString(row.name),
    description: normalizeString(row.description),
    color_hex: "",
    season_label: seasonLabel,
    status: "active",
    is_active: true,
  }));

  const fromCategories = state.wp_mcm_categories.map((row) => ({
    legacy_source: "wp_mcm_categories",
    legacy_id: String(row.id),
    slug: slugify(row.name),
    name: normalizeString(row.name),
    branch_name: normalizeString(row.name),
    description: normalizeString(row.description),
    color_hex: "",
    season_label: seasonLabel,
    status: "active",
    is_active: true,
  }));

  if (fromBranches.length || fromCategories.length) {
    return dedupeBy([...fromCategories, ...fromBranches], (record) =>
      `${slugify(record.name)}:${slugify(record.branch_name)}`,
    );
  }

  const postTypes = ["sporokulu_brans", "sporokulu_kategori"];

  return dedupeBy(
    postTypes.flatMap((postType) =>
      (state.postsByType[postType] ?? []).map((post) => ({
        legacy_source: postType,
        legacy_id: String(post.id),
        slug: slugify(post.post_name || post.post_title),
        name: normalizeString(post.post_title),
        branch_name: postType === "sporokulu_brans" ? normalizeString(post.post_title) : "",
        description: normalizeString(post.post_content || post.post_excerpt),
        color_hex: "",
        season_label: seasonLabel,
        status: post.post_status === "publish" ? "active" : "inactive",
        is_active: post.post_status === "publish",
      })),
    ),
    (record) => slugify(record.name),
  );
}

function buildStaffRecords(state, seasonLabel, seasonById, clubIdByLegacy, clubIdByName) {
  if (state.wp_mcm_staff.length) {
    return dedupeBy(
      state.wp_mcm_staff
        .filter((row) => !row.season_id || matchesSeason(seasonById.get(String(row.season_id)), seasonLabel))
        .map((row) => ({
          legacy_source: "wp_mcm_staff",
          legacy_id: String(row.id),
          club_id: clubIdByLegacy.get(legacyKey("wp_mcm_clubs", row.club_id)) ?? null,
          full_name: normalizeString(row.name),
          email: "",
          phone: "",
          role_title: normalizeString(row.role),
          salary: normalizeNumber(row.salary),
          season_label: normalizeSeasonLabel(seasonById.get(String(row.season_id)) || seasonLabel),
          notes: "",
          status: "active",
          is_active: true,
        })),
      (record) => `${slugify(record.full_name)}:${slugify(record.role_title)}`,
    );
  }

  return dedupeBy(
    (state.postsByType.calisan ?? []).map((post) => {
      const clubRef = getLastMetaValue(state.metaIndex, post.id, "kulup_ref");
      const clubPost = state.postsById.get(clubRef);
      const fullName = normalizeString(
        getLastMetaValue(state.metaIndex, post.id, "adi_soyadi") || post.post_title,
      );

      return {
        legacy_source: "calisan",
        legacy_id: String(post.id),
        club_id:
          clubIdByLegacy.get(legacyKey("kulup", clubRef)) ??
          clubIdByName.get(normalizeString(clubPost?.post_title)) ??
          null,
        full_name: fullName,
        email: "",
        phone: "",
        role_title: normalizeString(getLastMetaValue(state.metaIndex, post.id, "pozisyon")),
        salary: normalizeNumber(getLastMetaValue(state.metaIndex, post.id, "maas")),
        season_label:
          normalizeSeasonLabel(getLastMetaValue(state.metaIndex, post.id, "sezon")) || seasonLabel,
        notes: normalizeString(post.post_content),
        status: post.post_status === "publish" ? "active" : "inactive",
        is_active: post.post_status === "publish",
      };
    }),
    (record) => `${slugify(record.full_name)}:${slugify(record.role_title)}`,
  );
}

function buildAthleteRecords(
  state,
  seasonLabel,
  seasonById,
  clubIdByLegacy,
  clubIdByName,
  categoryIdByLegacy,
  categoryIdByName,
) {
  if (state.wp_mcm_athletes.length) {
    return dedupeBy(
      state.wp_mcm_athletes
        .filter((row) => !row.season_id || matchesSeason(seasonById.get(String(row.season_id)), seasonLabel))
        .map((row) => ({
          legacy_source: "wp_mcm_athletes",
          legacy_id: String(row.id),
          club_id: clubIdByLegacy.get(legacyKey("wp_mcm_clubs", row.club_id)) ?? null,
          program_category_id: categoryIdByName.get(normalizeString(row.category)) ?? null,
          full_name: normalizeString(row.full_name),
          email: "",
          phone: "",
          guardian_name: "",
          guardian_phone: "",
          birth_date: normalizeDate(row.birthdate) || null,
          gender: normalizeGender(row.gender),
          season_label: normalizeSeasonLabel(seasonById.get(String(row.season_id)) || seasonLabel),
          status: "active",
          notes: "",
          is_active: true,
        })),
      (record) => `${slugify(record.full_name)}:${record.birth_date ?? ""}`,
    );
  }

  return dedupeBy(
    (state.postsByType.sporokulu_ogrenci ?? []).map((post) => {
      const clubName = normalizeString(getLastMetaValue(state.metaIndex, post.id, "_kulup"));
      const categoryName = normalizeString(getLastMetaValue(state.metaIndex, post.id, "_kategori"));

      return {
        legacy_source: "sporokulu_ogrenci",
        legacy_id: String(post.id),
        club_id: clubIdByName.get(clubName) ?? null,
        program_category_id: categoryIdByName.get(categoryName) ?? null,
        full_name: normalizeString(post.post_title),
        email: "",
        phone: normalizeString(getLastMetaValue(state.metaIndex, post.id, "_telefon")),
        guardian_name: normalizeString(getLastMetaValue(state.metaIndex, post.id, "_veli_adi")),
        guardian_phone: "",
        birth_date: normalizeDate(getLastMetaValue(state.metaIndex, post.id, "_dogum_tarihi")) || null,
        gender: "",
        season_label: seasonLabel,
        status: post.post_status === "publish" ? "active" : "inactive",
        notes: normalizeString(post.post_content),
        is_active: post.post_status === "publish",
      };
    }),
    (record) => `${slugify(record.full_name)}:${record.birth_date ?? ""}`,
  );
}

function buildLessonRecords(
  state,
  seasonLabel,
  clubIdByLegacy,
  categoryIdByLegacy,
  branchNameByLegacy,
  staffIdByLegacy,
) {
  if (state.wp_mcm_lessons.length) {
    return dedupeBy(
      state.wp_mcm_lessons
        .filter(
          (row) =>
            dateWithinSeason(row.start_date, seasonLabel) ||
            dateWithinSeason(row.end_date, seasonLabel),
        )
        .map((row) => ({
          legacy_source: "wp_mcm_lessons",
          legacy_id: String(row.id),
          club_id: clubIdByLegacy.get(legacyKey("wp_mcm_clubs", row.club_id)) ?? null,
          program_category_id:
            categoryIdByLegacy.get(legacyKey("wp_mcm_categories", row.category_id)) ?? null,
          coach_staff_id: staffIdByLegacy.get(legacyKey("wp_mcm_staff", row.trainer)) ?? null,
          slug: slugify(row.title),
          title: normalizeString(row.title),
          branch_name:
            branchNameByLegacy.get(legacyKey("wp_mcm_branches", row.branch_id)) ?? "",
          days_text: normalizeString(row.days),
          start_date: normalizeDate(row.start_date) || null,
          end_date: normalizeDate(row.end_date) || null,
          start_time: normalizeString(row.start_time) || null,
          end_time: normalizeString(row.end_time) || null,
          capacity: null,
          season_label: seasonLabel,
          status: "active",
          notes: normalizeString(row.notes),
          is_active: true,
        })),
      (record) => `${slugify(record.title)}:${record.start_date ?? ""}:${record.start_time ?? ""}`,
    );
  }

  return dedupeBy(
    (state.postsByType.sporokulu_ders ?? [])
      .filter(
        (post) =>
          dateWithinSeason(getLastMetaValue(state.metaIndex, post.id, "_baslangic_tarihi"), seasonLabel) ||
          dateWithinSeason(getLastMetaValue(state.metaIndex, post.id, "_bitis_tarihi"), seasonLabel),
      )
      .map((post) => ({
        legacy_source: "sporokulu_ders",
        legacy_id: String(post.id),
        club_id:
          clubIdByLegacy.get(
            legacyKey("sporokulu_kulup", getLastMetaValue(state.metaIndex, post.id, "_kulup_id")),
          ) ?? null,
        program_category_id:
          categoryIdByLegacy.get(
            legacyKey(
              "sporokulu_kategori",
              getLastMetaValue(state.metaIndex, post.id, "_kategori_id"),
            ),
          ) ??
          categoryIdByName.get(normalizeString(post.post_title)) ??
          null,
        coach_staff_id: null,
        slug: slugify(post.post_name || post.post_title),
        title: normalizeString(post.post_title),
        branch_name:
          branchNameByLegacy.get(
            legacyKey("sporokulu_brans", getLastMetaValue(state.metaIndex, post.id, "_brans_id")),
          ) ?? "",
        days_text: parsePhpStringArray(getLastMetaValue(state.metaIndex, post.id, "_gunler")).join(", "),
        start_date: normalizeDate(getLastMetaValue(state.metaIndex, post.id, "_baslangic_tarihi")) || null,
        end_date: normalizeDate(getLastMetaValue(state.metaIndex, post.id, "_bitis_tarihi")) || null,
        start_time: normalizeString(getLastMetaValue(state.metaIndex, post.id, "_saat_baslangic")) || null,
        end_time: normalizeString(getLastMetaValue(state.metaIndex, post.id, "_saat_bitis")) || null,
        capacity: null,
        season_label: seasonLabel,
        status: post.post_status === "publish" ? "active" : "draft",
        notes: normalizeString(getLastMetaValue(state.metaIndex, post.id, "_notlar") || post.post_content),
        is_active: post.post_status === "publish",
      })),
    (record) => `${slugify(record.title)}:${record.start_date ?? ""}:${record.start_time ?? ""}`,
  );
}

function buildSessionRecords(state, seasonLabel, lessonIdByLegacy, staffIdByLegacy, lessonRecords) {
  const lessonByLegacy = new Map(
    lessonRecords.map((record) => [legacyKey(record.legacy_source, record.legacy_id), record]),
  );

  if (state.wp_mcm_sessions.length) {
    return dedupeBy(
      state.wp_mcm_sessions
        .filter((row) => dateWithinSeason(row.date || row.session_date, seasonLabel))
        .map((row) => {
          const lessonKey = legacyKey("wp_mcm_lessons", row.lesson_id);
          const lessonRecord = lessonByLegacy.get(lessonKey);

          return {
            legacy_source: "wp_mcm_sessions",
            legacy_id: String(row.id),
            lesson_id: lessonIdByLegacy.get(lessonKey) ?? null,
            coach_staff_id:
              staffIdByLegacy.get(legacyKey("wp_mcm_staff", row.trainer)) ??
              lessonRecord?.coach_staff_id ??
              null,
            title: lessonRecord ? `${lessonRecord.title} seansi` : `Seans ${row.id}`,
            session_date: normalizeDate(row.date || row.session_date) || null,
            start_time: normalizeString(row.start_time) || null,
            end_time: normalizeString(row.end_time) || null,
            location: "",
            season_label: seasonLabel,
            status: normalizeString(row.status) || "planned",
            notes: normalizeString(row.notes),
          };
        }),
      (record) => `${record.lesson_id ?? ""}:${record.session_date ?? ""}:${record.start_time ?? ""}`,
    );
  }

  return dedupeBy(
    (state.postsByType.sporokulu_seans ?? [])
      .filter((post) => dateWithinSeason(getLastMetaValue(state.metaIndex, post.id, "_seans_tarihi"), seasonLabel))
      .map((post) => {
        const lessonLegacyId = getLastMetaValue(state.metaIndex, post.id, "_ders_id");
        const lessonKey = legacyKey("sporokulu_ders", lessonLegacyId);
        const lessonRecord = lessonByLegacy.get(lessonKey);

        return {
          legacy_source: "sporokulu_seans",
          legacy_id: String(post.id),
          lesson_id: lessonIdByLegacy.get(lessonKey) ?? null,
          coach_staff_id: lessonRecord?.coach_staff_id ?? null,
          title: lessonRecord ? `${lessonRecord.title} seansi` : normalizeString(post.post_title),
          session_date: normalizeDate(getLastMetaValue(state.metaIndex, post.id, "_seans_tarihi")) || null,
          start_time:
            normalizeString(getLastMetaValue(state.metaIndex, post.id, "_saat_baslangic")) ||
            normalizeString(getLastMetaValue(state.metaIndex, post.id, "_seans_saat").split(" - ")[0]) ||
            null,
          end_time:
            normalizeString(getLastMetaValue(state.metaIndex, post.id, "_saat_bitis")) ||
            normalizeString(getLastMetaValue(state.metaIndex, post.id, "_seans_saat").split(" - ")[1]) ||
            null,
          location: "",
          season_label: seasonLabel,
          status: "planned",
          notes: normalizeString(post.post_content),
        };
      }),
    (record) => `${record.lesson_id ?? ""}:${record.session_date ?? ""}:${record.start_time ?? ""}`,
  );
}

function buildAttendanceRecords(state, sessionIdByLegacy, athleteIdByLegacy) {
  if (state.wp_mcm_attendance.length) {
    return dedupeBy(
      state.wp_mcm_attendance.map((row) => ({
        legacy_source: "wp_mcm_attendance",
        legacy_id: String(row.id),
        session_id: sessionIdByLegacy.get(legacyKey("wp_mcm_sessions", row.session_id)) ?? null,
        athlete_id: athleteIdByLegacy.get(legacyKey("wp_mcm_athletes", row.athlete_id)) ?? null,
        attendance_status: normalizeString(row.status) || "present",
        note: normalizeString(row.note),
        recorded_at: normalizeDateTime(row.recorded_at || row.created_at) || new Date().toISOString(),
      })),
      (record) => `${record.session_id ?? ""}:${record.athlete_id ?? ""}`,
    ).filter((record) => record.session_id && record.athlete_id);
  }

  const records = [];

  for (const post of state.postsByType.sporokulu_seans ?? []) {
    const sessionKey = legacyKey("sporokulu_seans", post.id);
    const sessionId = sessionIdByLegacy.get(sessionKey);

    if (!sessionId) {
      continue;
    }

    const attendanceEntries = parsePhpAttendanceMap(
      getLastMetaValue(state.metaIndex, post.id, "_seans_yoklama"),
    );

    for (const entry of attendanceEntries) {
      const athleteId =
        athleteIdByLegacy.get(legacyKey("sporokulu_ogrenci", entry.athleteId)) ?? null;

      if (!athleteId) {
        continue;
      }

      records.push({
        legacy_source: "sporokulu_seans_attendance",
        legacy_id: `${post.id}:${entry.athleteId}`,
        session_id: sessionId,
        athlete_id: athleteId,
        attendance_status: entry.flag === "1" ? "present" : "absent",
        note: "",
        recorded_at: new Date().toISOString(),
      });
    }
  }

  return dedupeBy(records, (record) => `${record.session_id}:${record.athlete_id}`);
}

function buildFeeItemRecords(state, seasonLabel, athleteRecords, athleteIdByLegacy) {
  const priceMap = new Map(
    state.wp_mcm_school_payment_prices.map((row) => [
      `${row.season_id}:${normalizeString(row.category)}`,
      normalizeNumber(row.price),
    ]),
  );

  if (state.wp_mcm_school_payments.length || state.wp_mcm_school_payment_prices.length) {
    return dedupeBy(
      athleteRecords
        .map((athlete) => {
          const legacyAthleteId =
            athlete.legacy_source === "wp_mcm_athletes" ? athlete.legacy_id : null;

          if (!legacyAthleteId) {
            return null;
          }

          const seasonId = [...state.wp_mcm_seasons].find(
            (season) => normalizeSeasonLabel(season.name) === seasonLabel,
          )?.id;
          const mcmAthlete = state.wp_mcm_athletes.find((row) => String(row.id) === legacyAthleteId);
          const amount =
            priceMap.get(`${seasonId}:${normalizeString(mcmAthlete?.category)}`) ?? 0;

          if (!amount) {
            return null;
          }

          const athletePayments = state.wp_mcm_school_payments
            .filter((payment) => String(payment.athlete_id) === legacyAthleteId)
            .reduce((total, payment) => total + normalizeNumber(payment.amount), 0);

          return {
            legacy_source: "wp_mcm_school_payment_prices",
            legacy_id: `${seasonId}:${legacyAthleteId}`,
            athlete_id: athleteIdByLegacy.get(legacyKey("wp_mcm_athletes", legacyAthleteId)) ?? null,
            lesson_id: null,
            title: `${seasonLabel} sezon ucreti`,
            description: normalizeString(mcmAthlete?.category),
            amount,
            currency: "TRY",
            due_date: seasonWindowFromLabel(seasonLabel)?.start ?? null,
            season_label: seasonLabel,
            status:
              athletePayments >= amount ? "paid" : athletePayments > 0 ? "partial" : "open",
          };
        })
        .filter(Boolean),
      (record) => legacyKey(record.legacy_source, record.legacy_id),
    ).filter((record) => record.athlete_id);
  }

  return dedupeBy(
    (state.postsByType.sporokulu_ucretkalem ?? []).map((post) => ({
      legacy_source: "sporokulu_ucretkalem",
      legacy_id: String(post.id),
      athlete_id: null,
      lesson_id: null,
      title: normalizeString(post.post_title),
      description: normalizeString(post.post_content || post.post_excerpt),
      amount: normalizeNumber(getLastMetaValue(state.metaIndex, post.id, "_ucret_tutar")),
      currency: "TRY",
      due_date: null,
      season_label: seasonLabel,
      status: "open",
    })),
    (record) => legacyKey(record.legacy_source, record.legacy_id),
  );
}

function buildPaymentRecords(state, seasonLabel, seasonById, athleteIdByLegacy, feeItemIdByLegacy, athleteClubLookup) {
  if (state.wp_mcm_school_payments.length) {
    return dedupeBy(
      state.wp_mcm_school_payments
        .filter((row) => matchesSeason(seasonById.get(String(row.season_id)) || seasonLabel, seasonLabel))
        .map((row) => ({
          legacy_source: "wp_mcm_school_payments",
          legacy_id: String(row.id),
          athlete_id: athleteIdByLegacy.get(legacyKey("wp_mcm_athletes", row.athlete_id)) ?? null,
          fee_item_id:
            feeItemIdByLegacy.get(legacyKey("wp_mcm_school_payment_prices", `${row.season_id}:${row.athlete_id}`)) ??
            null,
          club_id: athleteClubLookup.get(legacyKey("wp_mcm_athletes", row.athlete_id)) ?? null,
          amount: normalizeNumber(row.amount),
          currency: "TRY",
          payment_date: normalizeDate(row.created_at) || null,
          payment_month: normalizeString(row.payment_month),
          payment_method: "",
          total_due: normalizeNumber(row.total_due),
          notes: "",
          season_label: normalizeSeasonLabel(seasonById.get(String(row.season_id)) || seasonLabel),
        })),
      (record) => legacyKey(record.legacy_source, record.legacy_id),
    ).filter((record) => record.athlete_id);
  }

  return dedupeBy(
    (state.postsByType.sporokulu_odeme ?? []).map((post) => ({
      legacy_source: "sporokulu_odeme",
      legacy_id: String(post.id),
      athlete_id:
        athleteIdByLegacy.get(
          legacyKey("sporokulu_ogrenci", getLastMetaValue(state.metaIndex, post.id, "_ogrenci_id")),
        ) ?? null,
      fee_item_id:
        feeItemIdByLegacy.get(
          legacyKey(
            "sporokulu_ucretkalem",
            getLastMetaValue(state.metaIndex, post.id, "_ucretkalemi_id"),
          ),
        ) ?? null,
      club_id: null,
      amount: normalizeNumber(getLastMetaValue(state.metaIndex, post.id, "_odeme_tutar")),
      currency: "TRY",
      payment_date: normalizeDate(getLastMetaValue(state.metaIndex, post.id, "_odeme_tarih")) || null,
      payment_month: "",
      payment_method: normalizeString(getLastMetaValue(state.metaIndex, post.id, "_odeme_durum")),
      total_due: 0,
      notes: normalizeString(post.post_content),
      season_label:
        seasonLabelFromDate(getLastMetaValue(state.metaIndex, post.id, "_odeme_tarih")) || seasonLabel,
    })),
    (record) => legacyKey(record.legacy_source, record.legacy_id),
  ).filter((record) => record.athlete_id);
}

function buildRevenueRecords(state, seasonLabel, seasonById, clubIdByLegacy) {
  if (state.wp_mcm_revenues.length) {
    return dedupeBy(
      state.wp_mcm_revenues
        .filter(
          (row) =>
            matchesSeason(seasonById.get(String(row.season_id)) || seasonLabel, seasonLabel) ||
            dateWithinSeason(row.date, seasonLabel),
        )
        .map((row) => ({
          legacy_source: "wp_mcm_revenues",
          legacy_id: String(row.id),
          club_id: clubIdByLegacy.get(legacyKey("wp_mcm_clubs", row.club_id)) ?? null,
          title: normalizeString(row.revenue_type || row.description || "Gelir"),
          description: normalizeString(row.description),
          amount: normalizeNumber(row.amount),
          currency: normalizeCurrency(row.currency),
          revenue_type: normalizeString(row.revenue_type),
          revenue_date: normalizeDate(row.date) || null,
          season_label: normalizeSeasonLabel(seasonById.get(String(row.season_id)) || seasonLabel),
        })),
      (record) => legacyKey(record.legacy_source, record.legacy_id),
    );
  }

  return dedupeBy(
    (state.postsByType.gelir ?? []).map((post) => ({
      legacy_source: "gelir",
      legacy_id: String(post.id),
      club_id:
        clubIdByLegacy.get(legacyKey("kulup", getLastMetaValue(state.metaIndex, post.id, "kulup_ref"))) ??
        null,
      title: normalizeString(getLastMetaValue(state.metaIndex, post.id, "tur") || post.post_title || "Gelir"),
      description: normalizeString(getLastMetaValue(state.metaIndex, post.id, "aciklama") || post.post_content),
      amount: normalizeNumber(getLastMetaValue(state.metaIndex, post.id, "tutar")),
      currency: "TRY",
      revenue_type: normalizeString(getLastMetaValue(state.metaIndex, post.id, "tur")),
      revenue_date: normalizeDate(getLastMetaValue(state.metaIndex, post.id, "tarih")) || null,
      season_label:
        seasonLabelFromDate(getLastMetaValue(state.metaIndex, post.id, "tarih")) || seasonLabel,
    })),
    (record) => legacyKey(record.legacy_source, record.legacy_id),
  );
}

function buildExpenseRecords(state, seasonLabel, seasonById, clubIdByLegacy, staffIdByLegacy) {
  if (state.wp_mcm_expenses.length) {
    return dedupeBy(
      state.wp_mcm_expenses
        .filter(
          (row) =>
            matchesSeason(seasonById.get(String(row.season_id)) || seasonLabel, seasonLabel) ||
            dateWithinSeason(row.date, seasonLabel),
        )
        .map((row) => ({
          legacy_source: "wp_mcm_expenses",
          legacy_id: String(row.id),
          club_id: clubIdByLegacy.get(legacyKey("wp_mcm_clubs", row.club_id)) ?? null,
          staff_id: staffIdByLegacy.get(legacyKey("wp_mcm_staff", row.staff_id)) ?? null,
          title: normalizeString(row.expense_type || row.description || "Gider"),
          description: normalizeString(row.description),
          amount: normalizeNumber(row.amount),
          currency: normalizeCurrency(row.currency),
          expense_type: normalizeString(row.expense_type),
          expense_date: normalizeDate(row.date) || null,
          season_label: normalizeSeasonLabel(seasonById.get(String(row.season_id)) || seasonLabel),
        })),
      (record) => legacyKey(record.legacy_source, record.legacy_id),
    );
  }

  const postTypes = ["sporokulu_gider", "gider"];

  return dedupeBy(
    postTypes.flatMap((postType) =>
      (state.postsByType[postType] ?? []).map((post) => ({
        legacy_source: postType,
        legacy_id: String(post.id),
        club_id:
          clubIdByLegacy.get(legacyKey("kulup", getLastMetaValue(state.metaIndex, post.id, "kulup_ref"))) ??
          null,
        staff_id:
          staffIdByLegacy.get(
            legacyKey("calisan", getLastMetaValue(state.metaIndex, post.id, "calisan_ref")),
          ) ?? null,
        title: normalizeString(
          getLastMetaValue(state.metaIndex, post.id, "_giderkalem_id") ||
            getLastMetaValue(state.metaIndex, post.id, "tur") ||
            post.post_title ||
            "Gider",
        ),
        description: normalizeString(
          getLastMetaValue(state.metaIndex, post.id, "_gider_aciklama") ||
            getLastMetaValue(state.metaIndex, post.id, "aciklama") ||
            post.post_content,
        ),
        amount: normalizeNumber(
          getLastMetaValue(state.metaIndex, post.id, "_gider_tutar") ||
            getLastMetaValue(state.metaIndex, post.id, "tutar"),
        ),
        currency: "TRY",
        expense_type: normalizeString(
          getLastMetaValue(state.metaIndex, post.id, "tur") ||
            getLastMetaValue(state.metaIndex, post.id, "_giderkalem_id"),
        ),
        expense_date:
          normalizeDate(
            getLastMetaValue(state.metaIndex, post.id, "_gider_tarih") ||
              getLastMetaValue(state.metaIndex, post.id, "tarih"),
          ) || null,
        season_label:
          seasonLabelFromDate(
            getLastMetaValue(state.metaIndex, post.id, "_gider_tarih") ||
              getLastMetaValue(state.metaIndex, post.id, "tarih"),
          ) || seasonLabel,
      })),
    ),
    (record) => legacyKey(record.legacy_source, record.legacy_id),
  );
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const requiredEnv = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY",
  ].filter((envName) => !process.env[envName]);

  if (requiredEnv.length && !args.dryRun) {
    throw new Error(`Missing required env vars: ${requiredEnv.join(", ")}`);
  }

  const rawTables = await loadMysqlDumpTables(args.source, Object.keys(TABLE_COLUMNS));
  const state = objectFromRows(rawTables);

  state.postsById = new Map(state.wp_posts.map((post) => [String(post.id), post]));
  state.metaIndex = buildMetaIndex(state.wp_postmeta);
  state.postsByType = groupBy(
    state.wp_posts.filter((post) => normalizeString(post.post_status) !== "inherit"),
    "post_type",
  );

  const seasonLabel = detectSeasonLabel(state.wp_mcm_seasons, args.season);
  const seasonById = new Map(
    state.wp_mcm_seasons.map((row) => [String(row.id), normalizeSeasonLabel(row.name)]),
  );

  const clubRecords = buildClubRecords(state);
  const programCategoryRecords = buildProgramCategoryRecords(state, seasonLabel);

  const supabase = args.dryRun
    ? null
    : createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });

  let clubRows = [];
  let categoryRows = [];

  if (supabase) {
    clubRows = await upsertRows(supabase, "clubs", clubRecords);
    await writeLegacyMap(supabase, "clubs", clubRows);

    categoryRows = await upsertRows(supabase, "program_categories", programCategoryRecords);
    await writeLegacyMap(supabase, "program_categories", categoryRows);
  } else {
    clubRows = clubRecords.map((row) => ({
      id: `dry-${row.legacy_source}-${row.legacy_id}`,
      ...row,
    }));
    categoryRows = programCategoryRecords.map((row) => ({
      id: `dry-${row.legacy_source}-${row.legacy_id}`,
      ...row,
    }));
  }

  const clubIdByLegacy = new Map(
    clubRows.map((row) => [legacyKey(row.legacy_source, row.legacy_id), row.id]),
  );
  const clubIdByName = createNameMap(clubRows);
  const categoryIdByLegacy = new Map(
    categoryRows.map((row) => [legacyKey(row.legacy_source, row.legacy_id), row.id]),
  );
  const categoryIdByName = createNameMap(categoryRows);
  const branchNameByLegacy = new Map(
    programCategoryRecords.map((record) => [legacyKey(record.legacy_source, record.legacy_id), record.name]),
  );

  const staffRecords = buildStaffRecords(
    state,
    seasonLabel,
    seasonById,
    clubIdByLegacy,
    clubIdByName,
  );

  const staffRows = supabase
    ? await upsertRows(supabase, "staff", staffRecords)
    : staffRecords.map((row) => ({
        id: `dry-${row.legacy_source}-${row.legacy_id}`,
        ...row,
      }));

  if (supabase) {
    await writeLegacyMap(supabase, "staff", staffRows);
  }

  const staffIdByLegacy = new Map(
    staffRows.map((row) => [legacyKey(row.legacy_source, row.legacy_id), row.id]),
  );

  const athleteRecords = buildAthleteRecords(
    state,
    seasonLabel,
    seasonById,
    clubIdByLegacy,
    clubIdByName,
    categoryIdByLegacy,
    categoryIdByName,
  );

  const athleteRows = supabase
    ? await upsertRows(supabase, "athletes", athleteRecords)
    : athleteRecords.map((row) => ({
        id: `dry-${row.legacy_source}-${row.legacy_id}`,
        ...row,
      }));

  if (supabase) {
    await writeLegacyMap(supabase, "athletes", athleteRows);
  }

  const athleteIdByLegacy = new Map(
    athleteRows.map((row) => [legacyKey(row.legacy_source, row.legacy_id), row.id]),
  );
  const athleteClubLookup = new Map(
    athleteRecords.map((row) => [legacyKey(row.legacy_source, row.legacy_id), row.club_id ?? null]),
  );

  const lessonRecords = buildLessonRecords(
    state,
    seasonLabel,
    clubIdByLegacy,
    categoryIdByLegacy,
    branchNameByLegacy,
    staffIdByLegacy,
  );

  const lessonRows = supabase
    ? await upsertRows(supabase, "lessons", lessonRecords)
    : lessonRecords.map((row) => ({
        id: `dry-${row.legacy_source}-${row.legacy_id}`,
        ...row,
      }));

  if (supabase) {
    await writeLegacyMap(supabase, "lessons", lessonRows);
  }

  const lessonIdByLegacy = new Map(
    lessonRows.map((row) => [legacyKey(row.legacy_source, row.legacy_id), row.id]),
  );

  const sessionRecords = buildSessionRecords(
    state,
    seasonLabel,
    lessonIdByLegacy,
    staffIdByLegacy,
    lessonRecords,
  );

  const sessionRows = supabase
    ? await upsertRows(supabase, "sessions", sessionRecords)
    : sessionRecords.map((row) => ({
        id: `dry-${row.legacy_source}-${row.legacy_id}`,
        ...row,
      }));

  if (supabase) {
    await writeLegacyMap(supabase, "sessions", sessionRows);
  }

  const sessionIdByLegacy = new Map(
    sessionRows.map((row) => [legacyKey(row.legacy_source, row.legacy_id), row.id]),
  );

  const attendanceRecords = buildAttendanceRecords(state, sessionIdByLegacy, athleteIdByLegacy);
  const attendanceRows = supabase
    ? await upsertRows(supabase, "attendance", attendanceRecords)
    : attendanceRecords.map((row) => ({
        id: `dry-${row.legacy_source}-${row.legacy_id}`,
        ...row,
      }));

  if (supabase) {
    await writeLegacyMap(supabase, "attendance", attendanceRows);
  }

  const feeItemRecords = buildFeeItemRecords(state, seasonLabel, athleteRecords, athleteIdByLegacy);
  const feeItemRows = supabase
    ? await upsertRows(supabase, "fee_items", feeItemRecords)
    : feeItemRecords.map((row) => ({
        id: `dry-${row.legacy_source}-${row.legacy_id}`,
        ...row,
      }));

  if (supabase) {
    await writeLegacyMap(supabase, "fee_items", feeItemRows);
  }

  const feeItemIdByLegacy = new Map(
    feeItemRows.map((row) => [legacyKey(row.legacy_source, row.legacy_id), row.id]),
  );

  const paymentRecords = buildPaymentRecords(
    state,
    seasonLabel,
    seasonById,
    athleteIdByLegacy,
    feeItemIdByLegacy,
    athleteClubLookup,
  );
  const paymentRows = supabase
    ? await upsertRows(supabase, "payments", paymentRecords)
    : paymentRecords.map((row) => ({
        id: `dry-${row.legacy_source}-${row.legacy_id}`,
        ...row,
      }));

  if (supabase) {
    await writeLegacyMap(supabase, "payments", paymentRows);
  }

  const revenueRecords = buildRevenueRecords(state, seasonLabel, seasonById, clubIdByLegacy);
  const revenueRows = supabase
    ? await upsertRows(supabase, "revenues", revenueRecords)
    : revenueRecords.map((row) => ({
        id: `dry-${row.legacy_source}-${row.legacy_id}`,
        ...row,
      }));

  if (supabase) {
    await writeLegacyMap(supabase, "revenues", revenueRows);
  }

  const expenseRecords = buildExpenseRecords(
    state,
    seasonLabel,
    seasonById,
    clubIdByLegacy,
    staffIdByLegacy,
  );
  const expenseRows = supabase
    ? await upsertRows(supabase, "expenses", expenseRecords)
    : expenseRecords.map((row) => ({
        id: `dry-${row.legacy_source}-${row.legacy_id}`,
        ...row,
      }));

  if (supabase) {
    await writeLegacyMap(supabase, "expenses", expenseRows);
  }

  const summary = {
    clubs: clubRows.length,
    programCategories: categoryRows.length,
    staff: staffRows.length,
    athletes: athleteRows.length,
    lessons: lessonRows.length,
    sessions: sessionRows.length,
    attendance: attendanceRows.length,
    feeItems: feeItemRows.length,
    payments: paymentRows.length,
    revenues: revenueRows.length,
    expenses: expenseRows.length,
  };

  if (args.dryRun) {
    console.log("WordPress import dry-run");
    console.log(`Source: ${args.source}`);
    console.log(`Season: ${seasonLabel}`);
    console.log(summaryRow("clubs", summary.clubs));
    console.log(summaryRow("program_categories", summary.programCategories));
    console.log(summaryRow("staff", summary.staff));
    console.log(summaryRow("athletes", summary.athletes));
    console.log(summaryRow("lessons", summary.lessons));
    console.log(summaryRow("sessions", summary.sessions));
    console.log(summaryRow("attendance", summary.attendance));
    console.log(summaryRow("fee_items", summary.feeItems));
    console.log(summaryRow("payments", summary.payments));
    console.log(summaryRow("revenues", summary.revenues));
    console.log(summaryRow("expenses", summary.expenses));
    return;
  }

  fs.mkdirSync(path.resolve(process.cwd(), "tmp"), { recursive: true });
  fs.writeFileSync(
    path.resolve(process.cwd(), "tmp/wordpress-import-summary.json"),
    JSON.stringify(
      {
        source: args.source,
        seasonLabel,
        summary,
      },
      null,
      2,
    ),
  );

  console.log("WordPress import completed");
  console.log(`Season: ${seasonLabel}`);
  console.log(summaryRow("clubs", summary.clubs));
  console.log(summaryRow("program_categories", summary.programCategories));
  console.log(summaryRow("staff", summary.staff));
  console.log(summaryRow("athletes", summary.athletes));
  console.log(summaryRow("lessons", summary.lessons));
  console.log(summaryRow("sessions", summary.sessions));
  console.log(summaryRow("attendance", summary.attendance));
  console.log(summaryRow("fee_items", summary.feeItems));
  console.log(summaryRow("payments", summary.payments));
  console.log(summaryRow("revenues", summary.revenues));
  console.log(summaryRow("expenses", summary.expenses));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
