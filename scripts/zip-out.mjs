#!/usr/bin/env node
/**
 * Zips the /out folder after a static Next.js export.
 * Usage: npm run export:zip
 *
 * Requires a prior static export (see README — output: "export" in next.config.ts).
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "out");

if (!fs.existsSync(outDir)) {
  console.error(`
❌  No /out folder found.

Static export requires:
  1. Uncomment  output: "export"  in next.config.ts
  2. Run: npm run export

⚠️  Limitations: API routes, admin dashboard, CSV import, and dynamic
   Supabase pages will NOT work in a static export. Vercel/Netlify
   with SSR is the recommended deployment method.
`);
  process.exit(1);
}

const zipName = `texas-attorney-finder-static-${new Date().toISOString().slice(0, 10)}.zip`;
const zipPath = path.join(root, zipName);

try {
  execSync(`cd "${root}" && zip -r "${zipName}" out -x "*.DS_Store"`, {
    stdio: "inherit",
  });
  console.log(`\n✅  Created ${zipPath}`);
  console.log("   Upload contents to any static host (Apache, Nginx, S3, etc.)");
} catch {
  console.error("❌  zip command failed. Install zip (macOS/Linux) and retry.");
  process.exit(1);
}
