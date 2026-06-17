import "server-only";

import type { AppProfile } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  canViewResource,
  canWriteResource,
  getCurrentSeasonLabel,
  getOperationResource,
} from "@/lib/operations/config";
import type {
  DashboardAction,
  DashboardCard,
  OperationField,
  OperationFieldValue,
  OperationOptionSet,
  OperationOptionSource,
  OperationResourceDefinition,
  OperationResourceKey,
  OperationRow,
} from "@/lib/operations/types";

type RawRow = Record<string, unknown>;
type QueryError = { message: string } | null;
type SelectQuery = PromiseLike<{ data: RawRow[] | null; error: QueryError }> & {
  eq(column: string, value: unknown): SelectQuery;
  gte(column: string, value: unknown): SelectQuery;
  in(column: string, values: readonly unknown[]): SelectQuery;
};
type CountQuery = PromiseLike<{ count: number | null; error: QueryError }> & {
  eq(column: string, value: unknown): CountQuery;
  gte(column: string, value: unknown): CountQuery;
  in(column: string, values: readonly unknown[]): CountQuery;
};

const optionSourceConfig: Record<
  OperationOptionSource,
  {
    table: string;
    select: string;
    mapLabel: (row: RawRow) => string;
  }
> = {
  clubs: {
    table: "clubs",
    select: "id, name",
    mapLabel: (row) => String(row.name ?? row.id ?? "Kulup"),
  },
  program_categories: {
    table: "program_categories",
    select: "id, name, branch_name",
    mapLabel: (row) => {
      const name = String(row.name ?? "Kategori");
      const branch = String(row.branch_name ?? "");
      return branch ? `${name} · ${branch}` : name;
    },
  },
  staff: {
    table: "staff",
    select: "id, full_name, role_title",
    mapLabel: (row) => {
      const name = String(row.full_name ?? "Personel");
      const role = String(row.role_title ?? "");
      return role ? `${name} · ${role}` : name;
    },
  },
  athletes: {
    table: "athletes",
    select: "id, full_name",
    mapLabel: (row) => String(row.full_name ?? row.id ?? "Sporcu"),
  },
  lessons: {
    table: "lessons",
    select: "id, title, season_label",
    mapLabel: (row) => {
      const title = String(row.title ?? "Ders");
      const season = String(row.season_label ?? "");
      return season ? `${title} · ${season}` : title;
    },
  },
  sessions: {
    table: "sessions",
    select: "id, title, session_date, start_time",
    mapLabel: (row) => {
      const title = String(row.title ?? "Seans");
      const date = String(row.session_date ?? "");
      const time = String(row.start_time ?? "");
      const meta = [date, time].filter(Boolean).join(" · ");
      return meta ? `${title} · ${meta}` : title;
    },
  },
  fee_items: {
    table: "fee_items",
    select: "id, title, amount, currency",
    mapLabel: (row) => {
      const title = String(row.title ?? "Ucret kalemi");
      const amount = row.amount == null ? "" : `${row.amount}`;
      const currency = String(row.currency ?? "");
      const meta = [amount, currency].filter(Boolean).join(" ");
      return meta ? `${title} · ${meta}` : title;
    },
  },
};

function normalizeText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeRow(row: RawRow) {
  return row as OperationRow;
}

function summarizeAmount(rows: RawRow[]) {
  return rows.reduce((total, row) => total + Number(row.amount ?? 0), 0);
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildQuickActions(profile: AppProfile): DashboardAction[] {
  const actions: DashboardAction[] = [
    {
      title: "Dashboard",
      copy: "Rolunuze gore sayaclar ve ozetler burada toplanir.",
      href: "/admin-panel",
    },
    {
      title: "Seanslar",
      copy: "Takvim ve devam takibi ayni panelden akar.",
      href: "/admin-panel/sessions",
    },
    {
      title: "Yoklama",
      copy: "Devamsizlik ve katilim notlari bu akista tutulur.",
      href: "/admin-panel/attendance",
    },
  ];

  if (profile.role !== "sporcu") {
    actions.unshift({
      title: "Sporcular",
      copy: "Aktif sezon kayitlarini ve program eslesmelerini yonetin.",
      href: "/admin-panel/athletes",
    });
  }

  if (profile.role === "admin") {
    actions.push({
      title: "Yayin katmani",
      copy: "Public CMS artik /admin-panel/site altindan yonetiliyor.",
      href: "/admin-panel/site",
    });
  }

  return actions;
}

async function fetchRows(
  table: string,
  apply?: (query: SelectQuery) => SelectQuery,
) {
  const supabase = await createSupabaseServerClient();
  const baseQuery = supabase.from(table).select("*") as unknown as SelectQuery;
  let query = baseQuery;

  if (apply) {
    query = apply(query);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as RawRow[];
}

async function countRows(
  table: string,
  apply?: (query: CountQuery) => CountQuery,
) {
  const supabase = await createSupabaseServerClient();
  const baseQuery = supabase
    .from(table)
    .select("id", { count: "exact", head: true }) as unknown as CountQuery;
  let query = baseQuery;

  if (apply) {
    query = apply(query);
  }

  const { count, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

export async function getDashboardSnapshot(profile: AppProfile) {
  const currentSeason = getCurrentSeasonLabel();
  const today = new Date().toISOString().slice(0, 10);

  if (profile.role === "sporcu") {
    const [attendanceRows, feeRows, paymentRows, sessionCount] = await Promise.all([
      fetchRows("attendance", (query) => query.eq("athlete_id", profile.athleteId ?? "__missing__")),
      fetchRows("fee_items", (query) => query.eq("athlete_id", profile.athleteId ?? "__missing__")),
      fetchRows("payments", (query) => query.eq("athlete_id", profile.athleteId ?? "__missing__")),
      countRows("sessions", (query) => query.gte("session_date", today)),
    ]);

    const presentCount = attendanceRows.filter((row) => row.attendance_status === "present").length;
    const absentCount = attendanceRows.filter((row) => row.attendance_status === "absent").length;
    const openBalance = feeRows
      .filter((row) => row.status === "open" || row.status === "partial")
      .reduce((total, row) => total + Number(row.amount ?? 0), 0);

    const cards: DashboardCard[] = [
      {
        title: "Yaklasan seans",
        value: `${sessionCount}`,
        detail: "RLS ile gorulen program omurgasi",
      },
      {
        title: "Katildigim yoklama",
        value: `${presentCount}`,
        detail: `${absentCount} kayit devamsizlik/islem bekliyor`,
      },
      {
        title: "Acik bakiye",
        value: `${formatCurrency(openBalance)} TL`,
        detail: "Odeme bekleyen fee item toplami",
      },
      {
        title: "Toplam odeme",
        value: `${formatCurrency(summarizeAmount(paymentRows))} TL`,
        detail: "Hesabiniza bagli tahsilatlar",
      },
    ];

    return {
      cards,
      actions: buildQuickActions(profile),
    };
  }

  const [activeAthletes, activeStaff, upcomingSessions, openFeeRows, paymentRows, revenueRows, expenseRows] =
    await Promise.all([
      countRows("athletes", (query) =>
        query.eq("is_active", true).eq("season_label", currentSeason),
      ),
      countRows("staff", (query) => query.eq("is_active", true).eq("season_label", currentSeason)),
      countRows("sessions", (query) =>
        query.eq("season_label", currentSeason).gte("session_date", today),
      ),
      fetchRows("fee_items", (query) =>
        query.eq("season_label", currentSeason).in("status", ["open", "partial"]),
      ),
      fetchRows("payments", (query) => query.eq("season_label", currentSeason)),
      fetchRows("revenues", (query) => query.eq("season_label", currentSeason)),
      fetchRows("expenses", (query) => query.eq("season_label", currentSeason)),
    ]);

  const cards: DashboardCard[] = [
    {
      title: "Aktif sporcu",
      value: `${activeAthletes}`,
      detail: `${currentSeason} sezonu`,
    },
    {
      title: "Aktif personel",
      value: `${activeStaff}`,
      detail: "Rol ve ekip dagilimi",
    },
    {
      title: "Yaklasan seans",
      value: `${upcomingSessions}`,
      detail: "Guncel program takvimi",
    },
    {
      title: "Acik bakiye",
      value: `${formatCurrency(summarizeAmount(openFeeRows))} TL`,
      detail: "Odeme bekleyen fee item toplami",
    },
  ];

  if (profile.financeAccess === "read" || profile.financeAccess === "write") {
    cards.push(
      {
        title: "Tahsilat",
        value: `${formatCurrency(summarizeAmount(paymentRows))} TL`,
        detail: "Aktif sezon odemeleri",
      },
      {
        title: "Net akim",
        value: `${formatCurrency(summarizeAmount(revenueRows) - summarizeAmount(expenseRows))} TL`,
        detail: "Gelir - gider",
      },
    );
  }

  return {
    cards,
    actions: buildQuickActions(profile),
  };
}

export async function getResourceOptions(resource: OperationResourceDefinition) {
  const requiredSources = new Set<OperationOptionSource>();

  for (const field of resource.fields) {
    if (field.optionsSource) {
      requiredSources.add(field.optionsSource);
    }
  }

  if (!requiredSources.size) {
    return {} satisfies OperationOptionSet;
  }

  const optionEntries = await Promise.all(
    [...requiredSources].map(async (source) => {
      const config = optionSourceConfig[source];
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase
        .from(config.table)
        .select(config.select)
        .order("updated_at", { ascending: false, nullsFirst: false });

      if (error) {
        throw new Error(error.message);
      }

      const options = (data ?? []).map((row) => {
        const normalizedRow = row as unknown as RawRow;

        return {
          value: String(normalizedRow.id ?? ""),
          label: config.mapLabel(normalizedRow),
        };
      });

      return [source, options] as const;
    }),
  );

  return Object.fromEntries(optionEntries) as OperationOptionSet;
}

export async function getResourcePageSnapshot(resourceKey: string, profile: AppProfile) {
  const resource = getOperationResource(resourceKey);

  if (!resource || !canViewResource(resource, profile)) {
    return null;
  }

  const canWrite = canWriteResource(resource, profile);
  const [rows, options] = await Promise.all([
    listResourceRows(resource.key),
    canWrite ? getResourceOptions(resource) : Promise.resolve({}),
  ]);

  return {
    resource,
    rows,
    options,
    canWrite,
  };
}

export async function listResourceRows(resourceKey: OperationResourceKey) {
  const resource = getOperationResource(resourceKey);

  if (!resource) {
    throw new Error("Unsupported resource.");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from(resource.table)
    .select("*")
    .order(resource.orderBy.column, { ascending: resource.orderBy.ascending })
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => normalizeRow(row as RawRow));
}

export function parseResourcePayload(
  resource: OperationResourceDefinition,
  formData: FormData,
  profile: AppProfile,
) {
  const payload: Record<string, OperationFieldValue> = {};

  for (const field of resource.fields) {
    payload[field.name] = parseFieldValue(field, formData);
  }

  switch (resource.key) {
    case "attendance":
      payload.recorded_by = profile.id;
      payload.recorded_at = new Date().toISOString();
      break;
    case "payments":
    case "revenues":
    case "expenses":
      payload.recorded_by = profile.id;
      break;
    default:
      break;
  }

  return payload;
}

function parseFieldValue(field: OperationField, formData: FormData): OperationFieldValue {
  if (field.type === "checkbox") {
    return formData.has(field.name);
  }

  const raw = normalizeText(formData.get(field.name));

  if (!raw) {
    if (field.nullable) {
      return null;
    }

    if (field.type === "number") {
      return null;
    }

    return "";
  }

  if (field.type === "number") {
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return raw;
}

export function getFieldLabel(
  field: OperationField,
  value: OperationFieldValue | undefined,
  options: OperationOptionSet,
) {
  if (field.type === "checkbox") {
    return value ? "Evet" : "Hayir";
  }

  if (field.optionsSource) {
    const option = options[field.optionsSource]?.find((item) => item.value === String(value ?? ""));
    return option?.label ?? String(value ?? "");
  }

  if (field.options?.length) {
    const option = field.options.find((item) => item.value === String(value ?? ""));
    return option?.label ?? String(value ?? "");
  }

  return String(value ?? "");
}
