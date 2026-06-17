#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

import { createClient } from "@supabase/supabase-js";

const contentTypes = {
  ".csv": "text/csv",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

function parseArgs(argv) {
  const args = {
    bucket: "website-media",
    dryRun: false,
    sourceDir: path.resolve(process.cwd(), "../app/public/wp-content/uploads"),
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === "--dry-run") {
      args.dryRun = true;
      continue;
    }

    if (token === "--bucket") {
      args.bucket = argv[index + 1] ?? args.bucket;
      index += 1;
      continue;
    }

    if (token === "--source-dir") {
      args.sourceDir = path.resolve(process.cwd(), argv[index + 1] ?? "");
      index += 1;
    }
  }

  return args;
}

function walkFiles(rootDir) {
  const files = [];

  function visit(currentDir) {
    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      const absolutePath = path.join(currentDir, entry.name);

      if (entry.isDirectory()) {
        visit(absolutePath);
        continue;
      }

      if (entry.name.startsWith(".")) {
        continue;
      }

      files.push(absolutePath);
    }
  }

  visit(rootDir);
  return files;
}

function detectContentType(filePath) {
  return contentTypes[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(args.sourceDir)) {
    throw new Error(`Uploads directory not found: ${args.sourceDir}`);
  }

  const files = walkFiles(args.sourceDir);

  if (args.dryRun) {
    console.log("Media migration dry-run");
    console.log(`Bucket: ${args.bucket}`);
    console.log(`Source: ${args.sourceDir}`);
    console.log(`Files : ${files.length}`);
    return;
  }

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

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;

  for (const filePath of files) {
    const relativePath = path.relative(args.sourceDir, filePath).replace(/\\/g, "/");
    const fileBuffer = fs.readFileSync(filePath);
    const contentType = detectContentType(filePath);

    const { error } = await supabase.storage.from(args.bucket).upload(relativePath, fileBuffer, {
      contentType,
      upsert: false,
    });

    if (!error) {
      uploaded += 1;
      continue;
    }

    if (error.message.toLowerCase().includes("duplicate") || error.message.includes("409")) {
      skipped += 1;
      continue;
    }

    failed += 1;
    console.error(`${relativePath}: ${error.message}`);
  }

  fs.mkdirSync(path.resolve(process.cwd(), "tmp"), { recursive: true });
  fs.writeFileSync(
    path.resolve(process.cwd(), "tmp/media-migration-summary.json"),
    JSON.stringify(
      {
        bucket: args.bucket,
        sourceDir: args.sourceDir,
        totals: {
          files: files.length,
          uploaded,
          skipped,
          failed,
        },
      },
      null,
      2,
    ),
  );

  console.log("Media migration completed");
  console.log(`Bucket  : ${args.bucket}`);
  console.log(`Files   : ${files.length}`);
  console.log(`Uploaded: ${uploaded}`);
  console.log(`Skipped : ${skipped}`);
  console.log(`Failed  : ${failed}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
