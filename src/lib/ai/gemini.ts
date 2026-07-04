// ============================================================
// Google Gemini client
// Two responsibilities:
//   1. planDiscovery() — orchestration: turn a natural-language
//      intent into a structured DiscoveryPlan[].
//   2. enrichMovie() — enrichment: write aiSummary + SEO fields
//      for a single movie.
//
// Defensive: if GEMINI_API_KEY is missing or any call errors, both
// functions degrade gracefully — planDiscovery returns the default
// plan, enrichMovie returns null so the importer skips enrichment.
// Imports NEVER fail because of AI.
// ============================================================

import { GoogleGenAI, Type } from "@google/genai";
import {
  defaultDiscoveryPlan,
  type DiscoveryPlan,
} from "@/lib/import/discovery";

const API_KEY = process.env.GEMINI_API_KEY || "";
const MODEL = process.env.AI_MODEL || "gemini-2.0-flash";

// Lazy singleton — don't construct the client unless AI is actually used.
let _client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI | null {
  if (!API_KEY) return null;
  if (!_client) {
    _client = new GoogleGenAI({ apiKey: API_KEY });
  }
  return _client;
}

/** True when an API key is configured. Importer uses this to decide whether to enrich. */
export function isAiConfigured(): boolean {
  return Boolean(API_KEY);
}

// ============================================================
// 1. Orchestration — natural-language intent → DiscoveryPlan[]
// ============================================================

const planSchema = {
  type: Type.OBJECT,
  properties: {
    plan: {
      type: Type.ARRAY,
      description: "Ordered list of TMDb discovery operations to run",
      items: {
        type: Type.OBJECT,
        properties: {
          kind: {
            type: Type.STRING,
            enum: ["trending", "popular", "now_playing", "upcoming", "discover"],
            description: "Which TMDb feed to harvest candidate ids from",
          },
          window: {
            type: Type.STRING,
            enum: ["day", "week"],
            description: "trending window (kind=trending only)",
          },
          sort: {
            type: Type.STRING,
            description:
              "TMDb sort_by for discover, e.g. vote_average.desc, popularity.desc, release_date.desc",
          },
          region: {
            type: Type.STRING,
            description: "ISO-3166-1 alpha-2 region code, e.g. KR, JP, IN, US",
          },
          withOriginalLanguage: {
            type: Type.STRING,
            description: "ISO-639-1 original language code, e.g. ko, ja, hi",
          },
          withOriginCountry: {
            type: Type.STRING,
            description: "ISO-3166-1 origin country code for discover",
          },
          minVoteCount: { type: Type.NUMBER, description: "minimum vote count" },
          minVoteAverage: { type: Type.NUMBER, description: "minimum vote average 0-10" },
          year: { type: Type.NUMBER, description: "primary release year" },
          pages: {
            type: Type.NUMBER,
            description: "how many TMDb pages to walk (default 1)",
          },
        },
        required: ["kind"],
      },
    },
  },
  required: ["plan"],
} as const;

const PLAN_SYSTEM_PROMPT = `You are a movie-discovery planner for a worldwide movie database.
Given a natural-language import intent, output a JSON plan of TMDb discovery operations
to find relevant, real movies. Prefer diverse worldwide regions and cinematic markets
(Korea, Japan, India, China, Europe, Latin America, US/UK) when the intent is broad.
Each operation must be a valid TMDb endpoint: trending, popular, now_playing, upcoming,
or discover. For "discover", prefer vote_average.desc with a sensible minVoteCount
(200-2000) so results are well-known and well-documented, not obscure titles.
Limit to at most 8 operations. Return strictly JSON matching the schema.`;

/**
 * Turn an intent into a discovery plan via Gemini.
 * Returns the hardcoded default plan on any error or if AI is unconfigured.
 */
export async function planDiscovery(
  intent: string
): Promise<{ plan: DiscoveryPlan[]; source: "gemini" | "default"; note?: string }> {
  const client = getClient();
  if (!client) {
    return {
      plan: defaultDiscoveryPlan(),
      source: "default",
      note: "GEMINI_API_KEY not set — using default worldwide plan",
    };
  }

  try {
    const response = await client.models.generateContent({
      model: MODEL,
      contents: `Intent: ${intent}`,
      config: {
        systemInstruction: PLAN_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: planSchema,
        temperature: 0.4,
      },
    });

    const text = response.text;
    const parsed = JSON.parse(text) as { plan?: DiscoveryPlan[] };

    if (!Array.isArray(parsed.plan) || parsed.plan.length === 0) {
      throw new Error("Empty plan returned");
    }

    // Sanitize: drop items missing a valid kind, cap at 8.
    const validKinds = new Set([
      "trending",
      "popular",
      "now_playing",
      "upcoming",
      "discover",
    ]);
    const plan = parsed.plan
      .filter((p) => p && validKinds.has(p.kind))
      .slice(0, 8);

    if (plan.length === 0) throw new Error("No valid plan items");

    return { plan, source: "gemini" };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      plan: defaultDiscoveryPlan(),
      source: "default",
      note: `Gemini planDiscovery failed (${msg.slice(0, 120)}) — using default`,
    };
  }
}

// ============================================================
// 2. Enrichment — generate aiSummary + SEO fields
// ============================================================

const enrichSchema = {
  type: Type.OBJECT,
  properties: {
    aiSummary: {
      type: Type.STRING,
      description:
        "A concise, engaging, original summary of the movie in 2-3 sentences (max 300 chars). Do not copy the overview verbatim.",
    },
    seoTitle: {
      type: Type.STRING,
      description:
        "An SEO-optimized page title, e.g. 'Movie Title (Year) — Genre | Plot, Cast & Where to Watch'. Max 70 chars.",
    },
    seoDescription: {
      type: Type.STRING,
      description: "An SEO meta description. Max 160 chars.",
    },
    seoKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "5-10 relevant SEO keywords/phrases",
    },
  },
  required: ["aiSummary", "seoTitle", "seoDescription", "seoKeywords"],
} as const;

const ENRICH_SYSTEM_PROMPT = `You are an SEO and editorial assistant for a movie database.
Given a movie's title, year, tagline, genres, and overview, write an engaging, original
short summary plus SEO metadata. Never fabricate plot details beyond what's in the overview.
Return strictly JSON matching the schema.`;

export interface MovieEnrichmentInput {
  title: string;
  releaseYear?: number;
  tagline?: string;
  overview: string;
  genres: string[];
}

export interface MovieEnrichment {
  aiSummary: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
}

/**
 * Generate AI summary + SEO fields for one movie.
 * Returns null on any error so the caller can skip (never throws).
 */
export async function enrichMovie(
  input: MovieEnrichmentInput
): Promise<MovieEnrichment | null> {
  const client = getClient();
  if (!client) return null;

  const prompt = [
    `Title: ${input.title}`,
    input.releaseYear ? `Year: ${input.releaseYear}` : "",
    input.tagline ? `Tagline: ${input.tagline}` : "",
    input.genres.length > 0 ? `Genres: ${input.genres.join(", ")}` : "",
    `Overview: ${input.overview}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await client.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: ENRICH_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: enrichSchema,
        temperature: 0.6,
      },
    });

    const parsed = JSON.parse(response.text) as Partial<MovieEnrichment>;

    if (
      !parsed.aiSummary ||
      !parsed.seoTitle ||
      !parsed.seoDescription ||
      !Array.isArray(parsed.seoKeywords)
    ) {
      return null;
    }

    return {
      aiSummary: String(parsed.aiSummary).slice(0, 1000),
      seoTitle: String(parsed.seoTitle).slice(0, 200),
      seoDescription: String(parsed.seoDescription).slice(0, 300),
      seoKeywords: parsed.seoKeywords.map(String).slice(0, 15),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[gemini] enrichMovie failed for "${input.title}": ${msg.slice(0, 120)}`);
    return null;
  }
}
