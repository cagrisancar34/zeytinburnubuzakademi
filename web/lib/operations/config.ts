import type { AppProfile } from "@/lib/auth";
import {
  hasFinanceReadAccess,
  hasFinanceWriteAccess,
  isAdmin,
  isAthlete,
  isCoach,
} from "@/lib/auth";
import type {
  OperationOption,
  OperationResourceDefinition,
  OperationResourceKey,
} from "@/lib/operations/types";

const currencyOptions: OperationOption[] = [
  { value: "TRY", label: "TRY" },
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "₺", label: "₺" },
  { value: "$", label: "$" },
  { value: "€", label: "€" },
];

const resources: Record<OperationResourceKey, OperationResourceDefinition> = {
  clubs: {
    key: "clubs",
    table: "clubs",
    singularLabel: "Kulup",
    pluralLabel: "Kulupler",
    badge: "Operasyon",
    description: "Aktif kulup kayitlari, lokasyon ve logo referanslari.",
    primaryField: "name",
    orderBy: { column: "name", ascending: true },
    athleteVisible: false,
    coachVisible: true,
    adminVisible: true,
    coachWritable: true,
    adminWritable: true,
    fields: [
      { name: "name", label: "Kulup adi", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      { name: "location", label: "Lokasyon", type: "textarea", rows: 3 },
      { name: "logo_url", label: "Logo URL", type: "text" },
      { name: "notes", label: "Notlar", type: "textarea", rows: 3 },
      { name: "is_active", label: "Aktif", type: "checkbox" },
    ],
  },
  "program-categories": {
    key: "program-categories",
    table: "program_categories",
    singularLabel: "Program kategorisi",
    pluralLabel: "Program kategorileri",
    badge: "Planlama",
    description: "Brans ve kategori omurgasi, ders ve sporcu eslesmesinin ana katmani.",
    primaryField: "name",
    orderBy: { column: "name", ascending: true },
    athleteVisible: false,
    coachVisible: true,
    adminVisible: true,
    coachWritable: true,
    adminWritable: true,
    fields: [
      {
        name: "club_id",
        label: "Bagli kulup",
        type: "select",
        optionsSource: "clubs",
        nullable: true,
      },
      { name: "name", label: "Kategori adi", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      { name: "branch_name", label: "Brans", type: "text", required: true },
      { name: "description", label: "Aciklama", type: "textarea", rows: 3 },
      { name: "color_hex", label: "Renk", type: "text", placeholder: "#0f4c81" },
      {
        name: "season_label",
        label: "Sezon",
        type: "text",
        required: true,
        placeholder: "2025/2026",
      },
      { name: "is_active", label: "Aktif", type: "checkbox" },
    ],
  },
  athletes: {
    key: "athletes",
    table: "athletes",
    singularLabel: "Sporcu",
    pluralLabel: "Sporcular",
    badge: "Okul",
    description: "Aktif sezon sporcu kayitlari, veli bilgileri ve program baglantilari.",
    primaryField: "full_name",
    orderBy: { column: "updated_at", ascending: false },
    athleteVisible: false,
    coachVisible: true,
    adminVisible: true,
    coachWritable: true,
    adminWritable: true,
    fields: [
      { name: "full_name", label: "Ad soyad", type: "text", required: true },
      { name: "email", label: "E-posta", type: "text" },
      { name: "phone", label: "Telefon", type: "text" },
      { name: "guardian_name", label: "Veli adi", type: "text" },
      { name: "guardian_phone", label: "Veli telefonu", type: "text" },
      { name: "birth_date", label: "Dogum tarihi", type: "date", nullable: true },
      {
        name: "gender",
        label: "Cinsiyet",
        type: "select",
        options: [
          { value: "erkek", label: "Erkek" },
          { value: "kadin", label: "Kadin" },
          { value: "diger", label: "Diger" },
        ],
      },
      {
        name: "club_id",
        label: "Kulup",
        type: "select",
        optionsSource: "clubs",
        nullable: true,
      },
      {
        name: "program_category_id",
        label: "Program kategorisi",
        type: "select",
        optionsSource: "program_categories",
        nullable: true,
      },
      {
        name: "season_label",
        label: "Sezon",
        type: "text",
        required: true,
        placeholder: "2025/2026",
      },
      {
        name: "status",
        label: "Durum",
        type: "select",
        options: [
          { value: "active", label: "Aktif" },
          { value: "inactive", label: "Pasif" },
          { value: "archived", label: "Arsiv" },
        ],
      },
      { name: "notes", label: "Notlar", type: "textarea", rows: 3 },
      { name: "is_active", label: "Aktif", type: "checkbox" },
    ],
  },
  staff: {
    key: "staff",
    table: "staff",
    singularLabel: "Personel",
    pluralLabel: "Personel",
    badge: "Ekip",
    description: "Antrenor, fizyoterapist ve diger kadro kayitlari.",
    primaryField: "full_name",
    orderBy: { column: "updated_at", ascending: false },
    athleteVisible: false,
    coachVisible: true,
    adminVisible: true,
    coachWritable: false,
    adminWritable: true,
    fields: [
      { name: "full_name", label: "Ad soyad", type: "text", required: true },
      { name: "email", label: "E-posta", type: "text" },
      { name: "phone", label: "Telefon", type: "text" },
      {
        name: "club_id",
        label: "Kulup",
        type: "select",
        optionsSource: "clubs",
        nullable: true,
      },
      { name: "role_title", label: "Gorev", type: "text", required: true },
      { name: "salary", label: "Maas", type: "number", nullable: true, step: "0.01" },
      {
        name: "season_label",
        label: "Sezon",
        type: "text",
        required: true,
        placeholder: "2025/2026",
      },
      { name: "notes", label: "Notlar", type: "textarea", rows: 3 },
      { name: "is_active", label: "Aktif", type: "checkbox" },
    ],
  },
  lessons: {
    key: "lessons",
    table: "lessons",
    singularLabel: "Ders",
    pluralLabel: "Dersler",
    badge: "Planlama",
    description: "Ders planlari, gun dagilimi ve antrenor atamalari.",
    primaryField: "title",
    orderBy: { column: "start_date", ascending: false },
    athleteVisible: true,
    coachVisible: true,
    adminVisible: true,
    coachWritable: true,
    adminWritable: true,
    fields: [
      { name: "title", label: "Ders basligi", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      {
        name: "club_id",
        label: "Kulup",
        type: "select",
        optionsSource: "clubs",
        nullable: true,
      },
      {
        name: "program_category_id",
        label: "Kategori",
        type: "select",
        optionsSource: "program_categories",
        nullable: true,
      },
      {
        name: "coach_staff_id",
        label: "Sorumlu personel",
        type: "select",
        optionsSource: "staff",
        nullable: true,
      },
      { name: "branch_name", label: "Brans", type: "text" },
      { name: "days_text", label: "Gunler", type: "text", placeholder: "Pzt, Car, Cum" },
      { name: "start_date", label: "Baslangic", type: "date", nullable: true },
      { name: "end_date", label: "Bitis", type: "date", nullable: true },
      { name: "start_time", label: "Baslangic saati", type: "time", nullable: true },
      { name: "end_time", label: "Bitis saati", type: "time", nullable: true },
      { name: "capacity", label: "Kapasite", type: "number", nullable: true },
      {
        name: "season_label",
        label: "Sezon",
        type: "text",
        required: true,
        placeholder: "2025/2026",
      },
      {
        name: "status",
        label: "Durum",
        type: "select",
        options: [
          { value: "draft", label: "Taslak" },
          { value: "active", label: "Aktif" },
          { value: "archived", label: "Arsiv" },
        ],
      },
      { name: "notes", label: "Notlar", type: "textarea", rows: 3 },
      { name: "is_active", label: "Aktif", type: "checkbox" },
    ],
  },
  sessions: {
    key: "sessions",
    table: "sessions",
    singularLabel: "Seans",
    pluralLabel: "Seanslar",
    badge: "Takvim",
    description: "Derslerden uretilen seans planlari ve durum guncellemeleri.",
    primaryField: "title",
    orderBy: { column: "session_date", ascending: false },
    athleteVisible: true,
    coachVisible: true,
    adminVisible: true,
    coachWritable: true,
    adminWritable: true,
    fields: [
      { name: "title", label: "Seans basligi", type: "text", required: true },
      {
        name: "lesson_id",
        label: "Ders",
        type: "select",
        optionsSource: "lessons",
        nullable: true,
      },
      {
        name: "coach_staff_id",
        label: "Sorumlu personel",
        type: "select",
        optionsSource: "staff",
        nullable: true,
      },
      { name: "session_date", label: "Tarih", type: "date", required: true },
      { name: "start_time", label: "Baslangic saati", type: "time", nullable: true },
      { name: "end_time", label: "Bitis saati", type: "time", nullable: true },
      { name: "location", label: "Lokasyon", type: "text" },
      {
        name: "season_label",
        label: "Sezon",
        type: "text",
        required: true,
        placeholder: "2025/2026",
      },
      {
        name: "status",
        label: "Durum",
        type: "select",
        options: [
          { value: "planned", label: "Planli" },
          { value: "completed", label: "Tamamlandi" },
          { value: "cancelled", label: "Iptal" },
        ],
      },
      { name: "notes", label: "Notlar", type: "textarea", rows: 3 },
    ],
  },
  attendance: {
    key: "attendance",
    table: "attendance",
    singularLabel: "Yoklama",
    pluralLabel: "Yoklama",
    badge: "Devam",
    description: "Seans bazli katilim, devamsizlik ve not girisleri.",
    primaryField: "attendance_status",
    orderBy: { column: "recorded_at", ascending: false },
    athleteVisible: true,
    coachVisible: true,
    adminVisible: true,
    coachWritable: true,
    adminWritable: true,
    fields: [
      {
        name: "session_id",
        label: "Seans",
        type: "select",
        optionsSource: "sessions",
        required: true,
      },
      {
        name: "athlete_id",
        label: "Sporcu",
        type: "select",
        optionsSource: "athletes",
        required: true,
      },
      {
        name: "attendance_status",
        label: "Durum",
        type: "select",
        options: [
          { value: "present", label: "Geldi" },
          { value: "absent", label: "Gelmedi" },
          { value: "late", label: "Gecikti" },
          { value: "excused", label: "Izinli" },
        ],
      },
      { name: "note", label: "Not", type: "textarea", rows: 3 },
    ],
  },
  "fee-items": {
    key: "fee-items",
    table: "fee_items",
    singularLabel: "Ucret kalemi",
    pluralLabel: "Ucret kalemleri",
    badge: "Finans",
    description: "Acilik bakiyeler, aidat ve ders bagli ucret kalemleri.",
    primaryField: "title",
    orderBy: { column: "due_date", ascending: false },
    athleteVisible: true,
    coachVisible: true,
    adminVisible: true,
    coachWritable: true,
    adminWritable: true,
    requiresFinanceRead: true,
    requiresFinanceWrite: true,
    fields: [
      {
        name: "athlete_id",
        label: "Sporcu",
        type: "select",
        optionsSource: "athletes",
        required: true,
      },
      {
        name: "lesson_id",
        label: "Ders",
        type: "select",
        optionsSource: "lessons",
        nullable: true,
      },
      { name: "title", label: "Kalem adi", type: "text", required: true },
      { name: "description", label: "Aciklama", type: "textarea", rows: 3 },
      { name: "amount", label: "Tutar", type: "number", required: true, step: "0.01" },
      { name: "currency", label: "Para birimi", type: "select", options: currencyOptions },
      { name: "due_date", label: "Vade tarihi", type: "date", nullable: true },
      {
        name: "season_label",
        label: "Sezon",
        type: "text",
        required: true,
        placeholder: "2025/2026",
      },
      {
        name: "status",
        label: "Durum",
        type: "select",
        options: [
          { value: "open", label: "Acik" },
          { value: "partial", label: "Kismi odendi" },
          { value: "paid", label: "Odendi" },
          { value: "cancelled", label: "Iptal" },
        ],
      },
    ],
  },
  payments: {
    key: "payments",
    table: "payments",
    singularLabel: "Odeme",
    pluralLabel: "Odemeler",
    badge: "Finans",
    description: "Tahsilatlar, odeme ayi ve toplam borc referanslari.",
    primaryField: "payment_month",
    orderBy: { column: "payment_date", ascending: false },
    athleteVisible: true,
    coachVisible: true,
    adminVisible: true,
    coachWritable: true,
    adminWritable: true,
    requiresFinanceRead: true,
    requiresFinanceWrite: true,
    fields: [
      {
        name: "athlete_id",
        label: "Sporcu",
        type: "select",
        optionsSource: "athletes",
        required: true,
      },
      {
        name: "fee_item_id",
        label: "Ucret kalemi",
        type: "select",
        optionsSource: "fee_items",
        nullable: true,
      },
      {
        name: "club_id",
        label: "Kulup",
        type: "select",
        optionsSource: "clubs",
        nullable: true,
      },
      { name: "amount", label: "Tutar", type: "number", required: true, step: "0.01" },
      { name: "currency", label: "Para birimi", type: "select", options: currencyOptions },
      { name: "payment_date", label: "Odeme tarihi", type: "date", nullable: true },
      { name: "payment_month", label: "Odeme ayi", type: "text", placeholder: "2025-09" },
      { name: "payment_method", label: "Yontem", type: "text", placeholder: "Havale / Nakit" },
      { name: "total_due", label: "Toplam borc", type: "number", step: "0.01", nullable: true },
      {
        name: "season_label",
        label: "Sezon",
        type: "text",
        required: true,
        placeholder: "2025/2026",
      },
      { name: "notes", label: "Notlar", type: "textarea", rows: 3 },
    ],
  },
  revenues: {
    key: "revenues",
    table: "revenues",
    singularLabel: "Gelir",
    pluralLabel: "Gelirler",
    badge: "Finans",
    description: "Kulup gelirleri, bagislar ve ek tahsilatlar.",
    primaryField: "title",
    orderBy: { column: "revenue_date", ascending: false },
    athleteVisible: false,
    coachVisible: true,
    adminVisible: true,
    coachWritable: true,
    adminWritable: true,
    requiresFinanceRead: true,
    requiresFinanceWrite: true,
    fields: [
      {
        name: "club_id",
        label: "Kulup",
        type: "select",
        optionsSource: "clubs",
        nullable: true,
      },
      { name: "title", label: "Baslik", type: "text", required: true },
      { name: "description", label: "Aciklama", type: "textarea", rows: 3 },
      { name: "amount", label: "Tutar", type: "number", required: true, step: "0.01" },
      { name: "currency", label: "Para birimi", type: "select", options: currencyOptions },
      { name: "revenue_type", label: "Gelir tipi", type: "text" },
      { name: "revenue_date", label: "Tarih", type: "date", nullable: true },
      {
        name: "season_label",
        label: "Sezon",
        type: "text",
        required: true,
        placeholder: "2025/2026",
      },
    ],
  },
  expenses: {
    key: "expenses",
    table: "expenses",
    singularLabel: "Gider",
    pluralLabel: "Giderler",
    badge: "Finans",
    description: "Maas, kira ve diger operasyonel gider hareketleri.",
    primaryField: "title",
    orderBy: { column: "expense_date", ascending: false },
    athleteVisible: false,
    coachVisible: true,
    adminVisible: true,
    coachWritable: true,
    adminWritable: true,
    requiresFinanceRead: true,
    requiresFinanceWrite: true,
    fields: [
      {
        name: "club_id",
        label: "Kulup",
        type: "select",
        optionsSource: "clubs",
        nullable: true,
      },
      {
        name: "staff_id",
        label: "Personel",
        type: "select",
        optionsSource: "staff",
        nullable: true,
      },
      { name: "title", label: "Baslik", type: "text", required: true },
      { name: "description", label: "Aciklama", type: "textarea", rows: 3 },
      { name: "amount", label: "Tutar", type: "number", required: true, step: "0.01" },
      { name: "currency", label: "Para birimi", type: "select", options: currencyOptions },
      { name: "expense_type", label: "Gider tipi", type: "text" },
      { name: "expense_date", label: "Tarih", type: "date", nullable: true },
      {
        name: "season_label",
        label: "Sezon",
        type: "text",
        required: true,
        placeholder: "2025/2026",
      },
    ],
  },
};

export function getCurrentSeasonLabel(date = new Date()) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;

  return month >= 8 ? `${year}/${year + 1}` : `${year - 1}/${year}`;
}

export function getOperationResources() {
  return Object.values(resources);
}

export function getOperationResource(resourceKey: string) {
  return resources[resourceKey as OperationResourceKey] ?? null;
}

export function canViewResource(resource: OperationResourceDefinition, profile: AppProfile) {
  if (isAthlete(profile)) {
    return resource.athleteVisible;
  }

  if (resource.requiresFinanceRead && !hasFinanceReadAccess(profile)) {
    return false;
  }

  if (isAdmin(profile)) {
    return resource.adminVisible;
  }

  if (isCoach(profile)) {
    return resource.coachVisible;
  }

  return false;
}

export function canWriteResource(resource: OperationResourceDefinition, profile: AppProfile) {
  if (isAthlete(profile)) {
    return false;
  }

  if (resource.requiresFinanceWrite && !hasFinanceWriteAccess(profile)) {
    return false;
  }

  if (isAdmin(profile)) {
    return resource.adminWritable;
  }

  if (isCoach(profile)) {
    return resource.coachWritable;
  }

  return false;
}

export function getVisibleResources(profile: AppProfile) {
  return getOperationResources().filter((resource) => canViewResource(resource, profile));
}
