// Admin "Run now" trigger for the Auto Import AI Agent.
// Triggers a bounded batch via the cron endpoint using the admin session.

"use client";

import { useState } from "react";
import { Play, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

interface RunResult {
  ok: boolean;
  result?: {
    logId: string;
    status: string;
    total: number;
    imported: number;
    errors: number;
    enriched: number;
    planSource: string;
    elapsedMs: number;
    note?: string;
  };
  error?: string;
}

export function ImportTrigger() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RunResult["result"] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    const form = new FormData(e.currentTarget);
    const intent = (form.get("intent") as string)?.trim();
    const defaultPlan = (form.get("defaultPlan") as string) === "on";
    const skipEnrich = (form.get("skipEnrich") as string) === "on";

    const params = new URLSearchParams({ batchSize: "10" });
    if (intent) params.set("intent", intent);
    if (defaultPlan) params.set("defaultPlan", "1");
    if (skipEnrich) params.set("skipEnrich", "1");

    try {
      // No secret needed — the admin session authorizes this request.
      const res = await fetch(`/api/cron/import?${params.toString()}`, {
        method: "GET",
      });
      const data: RunResult = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || `Request failed (${res.status})`);
      } else {
        setResult(data.result ?? null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-8">
      <h2 className="text-lg font-semibold text-white mb-1">Run Import Now</h2>
      <p className="text-sm text-gray-400 mb-4">
        Trigger a small batch (10 movies) using your admin session. For large
        bulk imports, use the CLI: <code className="text-primary-400">npm run import:movies</code>.
      </p>

      <form onSubmit={run} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">
            Intent (optional)
          </label>
          <input
            name="intent"
            type="text"
            placeholder="e.g. popular Korean thrillers from 2023"
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Gemini translates this into a discovery plan. Leave blank for the default worldwide plan.
          </p>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
            <input type="checkbox" name="defaultPlan" className="rounded border-gray-600 bg-gray-800" />
            Skip Gemini planning (use default plan)
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
            <input type="checkbox" name="skipEnrich" className="rounded border-gray-600 bg-gray-800" />
            Skip AI enrichment
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {loading ? "Running..." : "Run Import"}
        </button>
      </form>

      {error && (
        <div className="mt-4 flex items-start gap-2 p-3 bg-red-950/50 border border-red-800 rounded-lg text-sm text-red-300">
          <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-4 flex items-start gap-2 p-3 bg-green-950/50 border border-green-800 rounded-lg text-sm text-green-300">
          <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <div>
            <p>
              <span className="font-semibold">{result.status}</span> —{" "}
              {result.imported}/{result.total} imported, {result.errors} errors
              {result.enriched > 0 && `, ${result.enriched} enriched`} in{" "}
              {(result.elapsedMs / 1000).toFixed(1)}s (plan: {result.planSource}).
            </p>
            {result.note && <p className="text-xs text-green-400 mt-1">{result.note}</p>}
            <p className="text-xs text-green-400 mt-1">
              Refresh to see the new row in the log below.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
