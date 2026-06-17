import type { AppProfile } from "@/lib/auth";
import { upsertOperationRecordAction, deleteOperationRecordAction } from "@/app/admin-panel/actions";
import { getFieldLabel } from "@/lib/operations/repository";
import type {
  OperationField,
  OperationOptionSet,
  OperationResourceDefinition,
  OperationRow,
} from "@/lib/operations/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ResourcePageProps = {
  canWrite: boolean;
  options: OperationOptionSet;
  profile: AppProfile;
  resource: OperationResourceDefinition;
  rows: OperationRow[];
};

function formatInputValue(value: unknown) {
  if (typeof value === "number") {
    return `${value}`;
  }

  if (typeof value === "string") {
    return value;
  }

  return "";
}

export function ResourcePage({
  canWrite,
  options,
  profile,
  resource,
  rows,
}: ResourcePageProps) {
  return (
    <section className="grid gap-6">
      <Card className="rounded-[34px] border-border/70">
        <CardHeader className="gap-3">
          <Badge className="w-fit" variant="outline">
            {resource.badge}
          </Badge>
          <CardTitle className="font-[family-name:var(--font-display)] text-5xl uppercase tracking-[0.05em]">
            {resource.pluralLabel}
          </CardTitle>
          <CardDescription className="max-w-3xl text-sm leading-7">
            {resource.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm text-slate-600 md:grid-cols-3">
          <StatusPill label="Rol" value={profile.role} />
          <StatusPill label="Kayit" value={`${rows.length}`} />
          <StatusPill label="Yazma" value={canWrite ? "Acik" : "Salt okuma"} />
        </CardContent>
      </Card>

      {canWrite ? (
        <EditorCard
          canDelete={false}
          canWrite={true}
          options={options}
          record={null}
          resource={resource}
          title={`Yeni ${resource.singularLabel.toLowerCase()} ekle`}
        />
      ) : null}

      {rows.length ? (
        <div className="grid gap-6 xl:grid-cols-2">
          {rows.map((row) => (
            <EditorCard
              canDelete={canWrite}
              canWrite={canWrite}
              key={row.id}
              options={options}
              record={row}
              resource={resource}
              title={String(row[resource.primaryField] ?? resource.singularLabel)}
            />
          ))}
        </div>
      ) : (
        <Card className="rounded-[30px] border-dashed border-border/80">
          <CardContent className="grid gap-2 p-6 text-sm text-slate-500">
            <p className="font-semibold text-slate-900">Henuz kayit yok.</p>
            <p>
              {canWrite
                ? "Ilk kaydi ustteki form ile ekleyebilirsiniz."
                : "Bu kaynak icin size acik kayit bulunmuyor veya rolunuz bu koleksiyonu salt okuma goruyor."}
            </p>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

function EditorCard({
  canDelete,
  canWrite,
  options,
  record,
  resource,
  title,
}: {
  canDelete: boolean;
  canWrite: boolean;
  options: OperationOptionSet;
  record: OperationRow | null;
  resource: OperationResourceDefinition;
  title: string;
}) {
  return (
    <Card className="rounded-[32px] border-border/70">
      <CardHeader className="gap-3">
        <Badge className="w-fit" variant="outline">
          {record ? "Kayit duzenle" : "Yeni kayit"}
        </Badge>
        <CardTitle className="font-[family-name:var(--font-display)] text-3xl uppercase tracking-[0.05em]">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5">
        {canWrite ? (
          <div className="grid gap-4">
            <form action={upsertOperationRecordAction} className="grid gap-5">
              <input name="resource" type="hidden" value={resource.key} />
              {record ? <input name="id" type="hidden" value={record.id} /> : null}

              <div className="grid gap-5 lg:grid-cols-2">
                {resource.fields.map((field) => (
                  <FieldInput
                    field={field}
                    key={`${record?.id ?? "new"}-${field.name}`}
                    options={options}
                    record={record}
                    resourceKey={resource.key}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit">{record ? "Kaydet" : "Kayit ekle"}</Button>
              </div>
            </form>

            {canDelete && record ? (
              <form action={deleteOperationRecordAction}>
                <input name="resource" type="hidden" value={resource.key} />
                <input name="id" type="hidden" value={record.id} />
                <Button type="submit" variant="outline">
                  Sil
                </Button>
              </form>
            ) : null}
          </div>
        ) : record ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {resource.fields.map((field) => (
              <div className="grid gap-2 rounded-[22px] border border-border/60 bg-secondary/55 px-4 py-4" key={`${record.id}-${field.name}`}>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                  {field.label}
                </p>
                <p className="text-sm leading-7 text-slate-900">
                  {getFieldLabel(field, record[field.name], options) || "—"}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function FieldInput({
  field,
  options,
  record,
  resourceKey,
}: {
  field: OperationField;
  options: OperationOptionSet;
  record: OperationRow | null;
  resourceKey: string;
}) {
  const inputId = `${resourceKey}-${record?.id ?? "new"}-${field.name}`;
  const defaultValue = record?.[field.name];

  if (field.type === "textarea") {
    return (
      <div className="grid gap-2 lg:col-span-2">
        <Label htmlFor={inputId}>{field.label}</Label>
        <Textarea
          defaultValue={formatInputValue(defaultValue)}
          id={inputId}
          name={field.name}
          placeholder={field.placeholder}
          rows={field.rows ?? 4}
        />
      </div>
    );
  }

  if (field.type === "select") {
    const selectOptions = field.optionsSource ? options[field.optionsSource] ?? [] : field.options ?? [];

    return (
      <div className="grid gap-2">
        <Label htmlFor={inputId}>{field.label}</Label>
        <select
          className="h-11 rounded-full border border-input bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          defaultValue={formatInputValue(defaultValue)}
          id={inputId}
          name={field.name}
          required={field.required}
        >
          <option value="">{field.nullable ? "Secilmedi" : "Secin"}</option>
          {selectOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (field.type === "checkbox") {
    return (
      <label
        className="flex items-center gap-3 rounded-[22px] border border-border/70 bg-secondary/60 px-4 py-3"
        htmlFor={inputId}
      >
        <input
          className="size-4 accent-[var(--primary)]"
          defaultChecked={Boolean(defaultValue)}
          id={inputId}
          name={field.name}
          type="checkbox"
        />
        <span className="text-sm font-medium text-slate-900">{field.label}</span>
      </label>
    );
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor={inputId}>{field.label}</Label>
      <Input
        defaultValue={formatInputValue(defaultValue)}
        id={inputId}
        name={field.name}
        placeholder={field.placeholder}
        required={field.required}
        step={field.type === "number" ? field.step ?? "1" : undefined}
        type={field.type}
      />
    </div>
  );
}

function StatusPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[22px] border border-border/70 bg-secondary/55 px-4 py-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 font-[family-name:var(--font-display)] text-2xl uppercase tracking-[0.04em] text-slate-950">
        {value}
      </p>
    </div>
  );
}
