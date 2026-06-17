#!/usr/bin/env node

import { createClient } from "@supabase/supabase-js";

const VALID_ROLES = new Set(["admin", "antrenor", "sporcu"]);
const VALID_FINANCE_ACCESS = new Set(["none", "read", "write"]);
const VALID_LOCALES = new Set(["tr", "en"]);

function parseArgs(argv) {
  const args = {
    dryRun: false,
    email: "",
    financeAccess: "write",
    help: false,
    locale: "tr",
    role: "admin",
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--help" || token === "-h") {
      args.help = true;
      continue;
    }

    if (token === "--dry-run") {
      args.dryRun = true;
      continue;
    }

    if (token === "--email") {
      args.email = String(argv[index + 1] ?? "").trim();
      index += 1;
      continue;
    }

    if (token === "--role") {
      args.role = String(argv[index + 1] ?? "").trim().toLowerCase();
      index += 1;
      continue;
    }

    if (token === "--finance-access") {
      args.financeAccess = String(argv[index + 1] ?? "").trim().toLowerCase();
      index += 1;
      continue;
    }

    if (token === "--locale") {
      args.locale = String(argv[index + 1] ?? "").trim().toLowerCase();
      index += 1;
    }
  }

  return args;
}

function printHelp() {
  console.log("Promote an existing Supabase profile.");
  console.log("");
  console.log("Usage:");
  console.log("  node ./scripts/promote-profile.mjs --email yonetim@example.com [options]");
  console.log("");
  console.log("Options:");
  console.log("  --role <admin|antrenor|sporcu>         Default: admin");
  console.log("  --finance-access <none|read|write>     Default: write");
  console.log("  --locale <tr|en>                       Default: tr");
  console.log("  --dry-run                              Show the proposed update only");
  console.log("  --help                                 Show this message");
}

function assertValidOption(label, value, validValues) {
  if (!validValues.has(value)) {
    throw new Error(`Invalid ${label}: ${value}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    printHelp();
    return;
  }

  if (!args.email) {
    throw new Error("Missing required --email value.");
  }

  assertValidOption("role", args.role, VALID_ROLES);
  assertValidOption("finance access", args.financeAccess, VALID_FINANCE_ACCESS);
  assertValidOption("locale", args.locale, VALID_LOCALES);

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );

  const { data: profile, error: selectError } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, finance_access, locale")
    .eq("email", args.email)
    .maybeSingle();

  if (selectError) {
    throw new Error(selectError.message);
  }

  if (!profile) {
    throw new Error(
      `Profile not found for ${args.email}. Create the user in Supabase Auth first so the profile trigger can run.`,
    );
  }

  const updatePayload = {
    role: args.role,
    finance_access: args.financeAccess,
    locale: args.locale,
  };

  if (args.dryRun) {
    console.log("Profile promotion dry-run");
    console.log(JSON.stringify({ current: profile, next: updatePayload }, null, 2));
    return;
  }

  const { data: updatedProfile, error: updateError } = await supabase
    .from("profiles")
    .update(updatePayload)
    .eq("id", profile.id)
    .select("id, email, full_name, role, finance_access, locale")
    .maybeSingle();

  if (updateError) {
    throw new Error(updateError.message);
  }

  console.log("Profile updated");
  console.log(JSON.stringify(updatedProfile, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
