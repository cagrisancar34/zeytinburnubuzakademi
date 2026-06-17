export type OperationResourceKey =
  | "clubs"
  | "program-categories"
  | "athletes"
  | "staff"
  | "lessons"
  | "sessions"
  | "attendance"
  | "fee-items"
  | "payments"
  | "revenues"
  | "expenses";

export type OperationOptionSource =
  | "clubs"
  | "program_categories"
  | "staff"
  | "athletes"
  | "lessons"
  | "sessions"
  | "fee_items";

export type OperationFieldType =
  | "text"
  | "textarea"
  | "date"
  | "time"
  | "number"
  | "select"
  | "checkbox";

export type OperationOption = {
  value: string;
  label: string;
};

export type OperationField = {
  name: string;
  label: string;
  type: OperationFieldType;
  required?: boolean;
  nullable?: boolean;
  placeholder?: string;
  description?: string;
  options?: OperationOption[];
  optionsSource?: OperationOptionSource;
  step?: string;
  rows?: number;
};

export type OperationResourceDefinition = {
  key: OperationResourceKey;
  table: string;
  singularLabel: string;
  pluralLabel: string;
  badge: string;
  description: string;
  primaryField: string;
  orderBy: {
    column: string;
    ascending: boolean;
  };
  fields: OperationField[];
  athleteVisible: boolean;
  coachVisible: boolean;
  adminVisible: boolean;
  coachWritable: boolean;
  adminWritable: boolean;
  requiresFinanceRead?: boolean;
  requiresFinanceWrite?: boolean;
};

export type OperationFieldValue = string | number | boolean | null;

export type OperationRow = {
  id: string;
  [key: string]: OperationFieldValue | undefined;
};

export type OperationOptionSet = Partial<Record<OperationOptionSource, OperationOption[]>>;

export type DashboardCard = {
  title: string;
  value: string;
  detail: string;
};

export type DashboardAction = {
  title: string;
  copy: string;
  href: string;
};
