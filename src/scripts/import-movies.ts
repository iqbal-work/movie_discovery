// ============================================================
// import-movies — optional CLI for one-off / backfill imports.
// Runs the same engine as the cron route, but locally with tsx,
// so it can import larger batches without HTTP timeouts.
//
// Usage (from project root):
//   npm run import:movies
//   npm run import:movies -- --intent="Korean thrillers from 2023"
//   npm run import:movies -- --batchSize=100 --no-enrich
//   npm run import:movies -- --default-plan
//
// Requires .env to be loaded (dotenv/config) and:
//   - DATABASE_URL      (Postgres)
//   - TMDB_API_KEY      (required for any import)
//   - GEMINI_API_KEY    (optional; enables AI planning + enrichment)
// ============================================================

import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { runImport } from "../lib/import/movie-importer";

// The shared prisma singleton in src/lib/prisma.ts caches on globalThis for
// the dev server hot-reload path, which we don't need in a one-shot CLI.
// Constructing a fresh client here keeps this script self-contained.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Inject our prisma instance into the module that the engine imports.
// The engine imports from "@/lib/prisma" which returns the cached singleton;
// for the CLI we override that cache so both share one connection pool.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).prisma = prisma;

interface CliArgs {
  intent?: string;
  batchSize: number;
  useDefaultPlan: boolean;
  skipEnrichment: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    batchSize: Number(process.env.IMPORT_BATCH_SIZE) || 40,
    useDefaultPlan: false,
    skipEnrichment: false,
  };
  for (const arg of argv.slice(2)) {
    if (arg.startsWith("--intent=")) args.intent = arg.slice(9);
    else if (arg.startsWith("--batchSize=")) args.batchSize = parseInt(arg.slice(12), 10);
    else if (arg === "--default-plan") args.useDefaultPlan = true;
    else if (arg === "--no-enrich") args.skipEnrichment = true;
  }
  return args;
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("❌ DATABASE_URL is not set. Check your .env file.");
    process.exit(1);
  }
  if (!process.env.TMDB_API_KEY) {
    console.error(
      "❌ TMDB_API_KEY is not set. Get a free key at https://www.themoviedb.org/settings/api"
    );
    process.exit(1);
  }

  const args = parseArgs(process.argv);
  console.log("🎬 Auto Import AI Agent — CLI");
  console.log(`   batch:    ${args.batchSize}`);
  console.log(`   intent:   ${args.intent || "(default worldwide)"}`);
  console.log(`   plan:     ${args.useDefaultPlan ? "default (no Gemini)" : "Gemini-orchestrated"}`);
  console.log(`   enrich:   ${args.skipEnrichment ? "off" : process.env.GEMINI_API_KEY ? "on (Gemini)" : "off (no key)"}`);
  console.log("");

  const result = await runImport({
    intent: args.intent,
    batchSize: args.batchSize,
    useDefaultPlan: args.useDefaultPlan,
    skipEnrichment: args.skipEnrichment,
  });

  console.log("");
  console.log(
    `${result.status === "COMPLETED" ? "✅" : "❌"} ${result.status}: ` +
      `${result.imported}/${result.total} imported, ${result.errors} errors` +
      (result.enriched > 0 ? `, ${result.enriched} enriched` : "") +
      ` in ${(result.elapsedMs / 1000).toFixed(1)}s`
  );
  if (result.note) console.log(`   note: ${result.note}`);
  console.log(`   logId: ${result.logId}`);
}

main()
  .catch((e) => {
    console.error("❌ Import failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
