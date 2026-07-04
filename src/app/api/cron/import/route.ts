// ============================================================
// Cron import endpoint
// GET /api/cron/import?secret=CRON_SECRET[&intent=...&batchSize=...&defaultPlan=1&skipEnrich=1]
//
// Protected by a shared secret (query param OR x-cron-secret header).
// Triggers a bounded batch of the Auto Import AI Agent.
//
// Supports two auth modes:
//   1. Cron/external scheduler: ?secret=CRON_SECRET (or header).
//   2. Admin "Run now" button: an authenticated ADMIN NextAuth session,
//      in which case no secret is required. Smaller batches only.
// ============================================================

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { runImport } from "@/lib/import/movie-importer";

// Next 16 route segment config.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
// Hint to deployment platforms — a single run covers a bounded batch,
// but enrichment can be slow, so allow up to 5 min.
export const maxDuration = 300;

/** Verify either the shared secret OR an authenticated admin session. */
async function authorize(req: Request): Promise<{
  ok: boolean;
  isAdmin: boolean;
  status: number;
  error?: string;
}> {
  const cronSecret = process.env.CRON_SECRET;

  // 1. Shared secret (cron scheduler / GitHub Action).
  const url = new URL(req.url);
  const providedSecret =
    url.searchParams.get("secret") || req.headers.get("x-cron-secret");

  if (providedSecret) {
    if (!cronSecret) {
      return {
        ok: false,
        isAdmin: false,
        status: 503,
        error: "CRON_SECRET is not configured on the server",
      };
    }
    // Constant-time-ish comparison to avoid trivial timing leaks.
    if (providedSecret.length !== cronSecret.length || providedSecret !== cronSecret) {
      return { ok: false, isAdmin: false, status: 401, error: "Invalid secret" };
    }
    return { ok: true, isAdmin: false, status: 200 };
  }

  // 2. Admin session (the "Run now" button in /admin/imports).
  const session = await getServerSession(authOptions);
  if (session?.user && session.user.role === "ADMIN") {
    return { ok: true, isAdmin: true, status: 200 };
  }

  return { ok: false, isAdmin: false, status: 401, error: "Unauthorized" };
}

export async function GET(req: Request) {
  const auth = await authorize(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const url = new URL(req.url);
  const intent = url.searchParams.get("intent") || undefined;
  const useDefaultPlan = url.searchParams.get("defaultPlan") === "1";
  const skipEnrichment = url.searchParams.get("skipEnrich") === "1";

  // Admin-triggered runs are capped smaller to stay within request budgets.
  const requestedBatch = url.searchParams.get("batchSize")
    ? parseInt(url.searchParams.get("batchSize")!, 10)
    : undefined;
  const batchSize = Math.max(
    1,
    Math.min(requestedBatch ?? (auth.isAdmin ? 10 : 40), auth.isAdmin ? 10 : 60)
  );

  try {
    const result = await runImport({
      intent,
      batchSize,
      useDefaultPlan,
      skipEnrichment,
    });
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[cron/import] run failed:", message);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
