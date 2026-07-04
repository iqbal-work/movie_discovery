// ============================================================
// Discovery plan
// A DiscoveryPlan describes one TMDb "feed" to harvest candidate
// movie ids from. The Gemini orchestrator turns a natural-language
// intent into a list of these; if Gemini is unavailable we fall
// back to defaultDiscoveryPlan(), which covers worldwide trending
// + top-rated-per-region (matching the "worldwide" framing).
// ============================================================

import { COUNTRIES } from "@/lib/constants";

export type DiscoveryKind =
  | "trending"
  | "popular"
  | "now_playing"
  | "upcoming"
  | "discover";

export interface DiscoveryPlan {
  /** Which TMDb feed to hit. */
  kind: DiscoveryKind;
  /** trending window (only used when kind === "trending"). */
  window?: "day" | "week";
  /** TMDb sort_by (only used when kind === "discover"). */
  sort?: string;
  /** ISO-3166-1 alpha-2 region code (e.g. "KR", "JP", "US"). */
  region?: string;
  /** ISO-639-1 original language code (e.g. "ko", "ja", "hi"). */
  withOriginalLanguage?: string;
  /** ISO-3166-1 origin country code for discover. */
  withOriginCountry?: string;
  /** Minimum vote count, to filter out obscure/low-data titles. */
  minVoteCount?: number;
  /** Minimum vote average (0-10). */
  minVoteAverage?: number;
  /** Primary release year. */
  year?: number;
  /** How many TMDb pages of this feed to walk (default 1). */
  pages?: number;
}

// Rough ISO-639-1 mapping for the major cinema markets we crawl by region.
const REGION_LANGUAGES: Record<string, string> = {
  KR: "ko",
  JP: "ja",
  IN: "hi",
  CN: "zh",
  TH: "th",
  TR: "tr",
  FR: "fr",
  DE: "de",
  ES: "es",
  IT: "it",
  BR: "pt",
  MX: "es",
  GB: "en",
  US: "en",
  BD: "bn",
  PK: "ur",
};

// Regions we explicitly crawl for "top-rated worldwide cinema".
// Trimmed to the major film-producing markets to keep the default
// batch within a sensible size each cron tick.
const WORLDWIDE_REGIONS = [
  "US",
  "GB",
  "KR",
  "JP",
  "IN",
  "CN",
  "FR",
  "DE",
  "ES",
  "IT",
  "TR",
  "BR",
  "MX",
  "TH",
];

/**
 * Default fallback plan used when Gemini is not configured or errors.
 * Combines global trending with top-rated discover per major region.
 */
export function defaultDiscoveryPlan(): DiscoveryPlan[] {
  const plan: DiscoveryPlan[] = [
    { kind: "trending", window: "week", pages: 1 },
    { kind: "popular", pages: 1 },
  ];

  for (const region of WORLDWIDE_REGIONS) {
    plan.push({
      kind: "discover",
      region,
      withOriginCountry: region,
      withOriginalLanguage: REGION_LANGUAGES[region],
      sort: "vote_average.desc",
      minVoteCount: 200,
      minVoteAverage: 7,
      pages: 1,
    });
  }

  return plan;
}

/** Human-readable summary of a plan for ImportLog messages. */
export function summarizePlan(plan: DiscoveryPlan[]): string {
  const parts = plan.map((p) => {
    if (p.kind === "trending") return `trending/${p.window || "week"}`;
    if (p.kind === "discover") return `discover:${p.region || "any"}`;
    return p.kind;
  });
  return parts.join(", ");
}

/** Verify COUNTRIES constants actually include a region code (sanity helper). */
export function supportsRegion(code: string): boolean {
  return COUNTRIES.some((c) => c.code === code);
}
