// ============================================================
// TMDb API client
// Thin wrapper around The Movie Database v3 REST API.
// Used by the Auto Import AI Agent to discover + fetch movies.
// Docs: https://developer.themoviedb.org/reference
// ============================================================

import { generateSlug } from "@/lib/utils";

const TMDB_BASE_URL =
  process.env.TMDB_API_URL || "https://api.themoviedb.org/3";
const TMDB_API_KEY = process.env.TMDB_API_KEY || "";

/** Throw a clear error if the key is missing — imports cannot work without it. */
export function assertTmdbConfigured(): void {
  if (!TMDB_API_KEY) {
    throw new Error(
      "TMDB_API_KEY is not set. Get a free key at https://www.themoviedb.org/settings/api and add it to .env"
    );
  }
}

/** Generic retry with exponential backoff, primarily for TMDb 429 rate limits. */
async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchWithRetry(
  url: string,
  retries = 3,
  backoffMs = 500
): Promise<Response> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      // Always fetch fresh data — imports must not be served from cache.
      cache: "no-store",
    });

    // Retry on 429 (rate limited) and 5xx (transient server errors).
    if (res.status === 429 || res.status >= 500) {
      if (attempt === retries) return res;
      const retryAfter = Number(res.headers.get("Retry-After"));
      const wait = retryAfter > 0 ? retryAfter * 1000 : backoffMs * 2 ** attempt;
      await sleep(wait);
      continue;
    }
    return res;
  }
  // Unreachable, but satisfies the type checker.
  throw new Error(`fetchWithRetry exhausted for ${url}`);
}

/**
 * Core GET helper. Injects api_key and serializes params.
 * Returns parsed JSON or throws a descriptive error.
 */
export async function tmdbGet<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined> = {}
): Promise<T> {
  assertTmdbConfigured();

  const url = new URL(`${TMDB_BASE_URL}${path}`);
  url.searchParams.set("api_key", TMDB_API_KEY);
  url.searchParams.set("language", "en-US");
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }

  const res = await fetchWithRetry(url.toString());
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `TMDb ${res.status} for ${path}: ${body.slice(0, 200)}`
    );
  }
  return res.json() as Promise<T>;
}

// ============================================================
// Response shapes (only the fields we use)
// ============================================================

export interface TmdbMovieListItem {
  id: number;
  title?: string;
  original_title?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string | null;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
}

interface TmdbPagedResponse<T> {
  page: number;
  total_pages: number;
  total_results: number;
  results: T[];
}

// ============================================================
// Discovery endpoints — return candidate movie ids
// ============================================================

/** /trending/movie/{window} — global trending feed. */
export async function getTrending(
  window: "day" | "week" = "week",
  page = 1
): Promise<TmdbMovieListItem[]> {
  const data = await tmdbGet<TmdbPagedResponse<TmdbMovieListItem>>(
    `/trending/movie/${window}`,
    { page }
  );
  return data.results;
}

/** /movie/popular */
export async function getPopular(page = 1): Promise<TmdbMovieListItem[]> {
  const data = await tmdbGet<TmdbPagedResponse<TmdbMovieListItem>>(
    "/movie/popular",
    { page }
  );
  return data.results;
}

/** /movie/now_playing */
export async function getNowPlaying(page = 1): Promise<TmdbMovieListItem[]> {
  const data = await tmdbGet<TmdbPagedResponse<TmdbMovieListItem>>(
    "/movie/now_playing",
    { page }
  );
  return data.results;
}

/** /movie/upcoming */
export async function getUpcoming(page = 1): Promise<TmdbMovieListItem[]> {
  const data = await tmdbGet<TmdbPagedResponse<TmdbMovieListItem>>(
    "/movie/upcoming",
    { page }
  );
  return data.results;
}

/** /discover/movie — supports region, sort, vote filters. */
export async function discoverMovie(opts: {
  sort?: string;
  region?: string;
  withOriginCountry?: string;
  withOriginalLanguage?: string;
  minVoteCount?: number;
  minVoteAverage?: number;
  year?: number;
  page?: number;
}): Promise<TmdbMovieListItem[]> {
  const data = await tmdbGet<TmdbPagedResponse<TmdbMovieListItem>>(
    "/discover/movie",
    {
      sort_by: opts.sort || "popularity.desc",
      region: opts.region,
      with_origin_country: opts.withOriginCountry,
      with_original_language: opts.withOriginalLanguage,
      "vote_count.gte": opts.minVoteCount,
      "vote_average.gte": opts.minVoteAverage,
      primary_release_year: opts.year,
      page: opts.page || 1,
      include_adult: false,
      "vote_count.lte": 20000, // avoid static "all-time" inflation dominating
    }
  );
  return data.results;
}

// ============================================================
// Detail endpoint — full movie with appended responses
// ============================================================

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbPersonRef {
  id: number;
  name: string;
  character?: string;
  job?: string;
  department?: string;
  profile_path?: string | null;
  gender?: number;
  popularity?: number;
}

export interface TmdbCastEntry extends TmdbPersonRef {
  cast_id?: number;
  order?: number;
  credit_id?: string;
}

export interface TmdbCrewEntry extends TmdbPersonRef {
  credit_id?: string;
}

export interface TmdbSpokenLanguage {
  english_name: string;
  iso_639_1: string;
  name: string;
}

export interface TmdbProductionCountry {
  iso_3166_1: string;
  name: string;
}

export interface TmdbProductionCompany {
  id: number;
  name: string;
  logo_path?: string | null;
  origin_country?: string;
}

export interface TmdbVideo {
  id: string;
  key: string;
  site: string;
  type: string;
  official?: boolean;
  name?: string;
}

export interface TmdbProviderEntry {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
}

export interface TmdbWatchProviderResult {
  link?: string;
  flatrate?: TmdbProviderEntry[];
  rent?: TmdbProviderEntry[];
  buy?: TmdbProviderEntry[];
  ads?: TmdbProviderEntry[];
  free?: TmdbProviderEntry[];
}

export interface TmdbReleaseDate {
  certification: string;
  iso_639_1?: string;
  type: number; // 1=Premiere,2=Theatrical(Limited),3=Theatrical,4=Digital,5=Physical,6=TV
  note?: string;
  release_date: string;
}

export interface TmdbImage {
  file_path: string;
  vote_average?: number;
  vote_count?: number;
  aspect_ratio?: number;
  width?: number;
  height?: number;
  iso_639_1?: string | null;
}

export interface TmdbMovieDetails {
  id: number;
  title: string;
  original_title?: string;
  tagline?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  runtime?: number | null;
  release_date?: string | null;
  budget?: number;
  revenue?: number;
  status?: string;
  imdb_id?: string | null;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  homepage?: string | null;
  genres?: TmdbGenre[];
  spoken_languages?: TmdbSpokenLanguage[];
  production_countries?: TmdbProductionCountry[];
  production_companies?: TmdbProductionCompany[];
  // Appended responses
  credits?: { cast: TmdbCastEntry[]; crew: TmdbCrewEntry[] };
  videos?: { results: TmdbVideo[] };
  images?: {
    backdrops?: TmdbImage[];
    posters?: TmdbImage[];
  };
  "watch/providers"?: { results: Record<string, TmdbWatchProviderResult | undefined> };
  release_dates?: { results: Array<{ iso_3166_1: string; release_dates: TmdbReleaseDate[] }> };
  similar?: TmdbPagedResponse<TmdbMovieListItem>;
  recommendations?: TmdbPagedResponse<TmdbMovieListItem>;
  belongs_to_collection?: { id: number; name: string } | null;
}

/**
 * Fetch a full movie with all appended responses needed for import.
 * Uses comma-separated `append_to_response` to keep it to one request.
 */
export async function getMovieDetails(
  tmdbId: number
): Promise<TmdbMovieDetails> {
  return tmdbGet<TmdbMovieDetails>(`/movie/${tmdbId}`, {
    append_to_response:
      "credits,videos,images,watch/providers,release_dates,similar,recommendations",
    include_image_language: "en,null",
  });
}

/** Build a stable slug for a person from their name. */
export function personSlug(name: string): string {
  return generateSlug(name) || `person-${name.length}`;
}
