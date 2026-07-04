// ============================================================
// TMDb → Prisma mapper
// Pure transformation: turns a TmdbMovieDetails payload into
// plain structured data the importer can persist. No DB calls
// here, which keeps this unit easy to reason about and test.
// ============================================================

import type {
  TmdbMovieDetails,
  TmdbCastEntry,
  TmdbCrewEntry,
  TmdbImage,
  TmdbProviderEntry,
} from "@/lib/tmdb/client";
import { generateSlug } from "@/lib/utils";

// Caps so a single movie can't flood a join table.
const MAX_CAST = 30;
const MAX_CREW = 30;
const MAX_IMAGES = 12;
const MAX_PROVIDERS = 12;

// Prisma MovieStatus enum string values (see prisma/schema.prisma).
type MovieStatus =
  | "RUMORED"
  | "PLANNED"
  | "IN_PRODUCTION"
  | "POST_PRODUCTION"
  | "RELEASED"
  | "CANCELLED";

const STATUS_MAP: Record<string, MovieStatus> = {
  Rumored: "RUMORED",
  Planned: "PLANNED",
  "In Production": "IN_PRODUCTION",
  "Post Production": "POST_PRODUCTION",
  Released: "RELEASED",
  Canceled: "CANCELLED",
  Cancelled: "CANCELLED",
};

// Prisma ProviderType enum string values.
type ProviderType = "FLATRATE" | "BUY" | "RENT" | "ADS" | "FREE";

// Preference order when a provider appears under multiple availability types
// across countries — the first one wins so we never violate the composite PK
// (movieId, streamingProviderId).
const PROVIDER_TYPE_RANK: ProviderType[] = ["FLATRATE", "ADS", "FREE", "RENT", "BUY"];

// Prisma ImageType enum string values.
type ImageType = "BACKDROP" | "POSTER" | "STILLS" | "LOGO" | "PROFILE";

// ============================================================
// Output shape
// ============================================================

export interface MappedGenre {
  tmdbId: number;
  name: string;
  slug: string;
}

export interface MappedCountry {
  name: string;
  code: string; // ISO-3166-1 alpha-2
  slug: string;
}

export interface MappedLanguage {
  name: string;
  code: string; // ISO-639-1
  nativeName?: string;
  slug: string;
}

export interface MappedProductionCompany {
  tmdbId: number;
  name: string;
  logoPath?: string | null;
  originCountry?: string;
}

export interface MappedStreamingProvider {
  tmdbId: number;
  name: string;
  logoPath?: string | null;
  type: ProviderType;
}

export interface MappedPerson {
  tmdbId: number;
  name: string;
  slug: string;
  profilePath?: string | null;
  gender?: string;
  popularity?: number;
}

export interface MappedCastMember extends MappedPerson {
  character?: string;
  order: number;
  creditId?: string;
}

export interface MappedCrewMember extends MappedPerson {
  department: string;
  job?: string;
  creditId?: string;
}

export interface MappedImage {
  path: string;
  type: ImageType;
  width?: number;
  height?: number;
  aspectRatio?: number;
  language?: string;
  voteAverage?: number;
  voteCount?: number;
}

export interface MappedMovie {
  tmdbId: number;
  title: string;
  slug: string;
  originalTitle?: string;
  tagline?: string;
  overview: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  trailerKey?: string;
  trailerUrl?: string;
  runtime?: number;
  releaseDate?: Date;
  releaseYear?: number;
  budget?: bigint;
  revenue?: bigint;
  status: MovieStatus;
  ageRating?: string;
  imdbId?: string;
  imdbRating?: number;
  imdbVotes?: number;
  tmdbRating?: number;
  tmdbVotes?: number;
  popularity?: number;
  homepage?: string;
  collectionTmdbId?: number;
  collectionName?: string;
  // Relations
  genres: MappedGenre[];
  countries: MappedCountry[];
  languages: MappedLanguage[];
  productionCompanies: MappedProductionCompany[];
  streamingProviders: MappedStreamingProvider[];
  cast: MappedCastMember[];
  crew: MappedCrewMember[];
  images: MappedImage[];
  // Just tmdb ids — the importer connects only the ones already in our DB.
  similarTmdbIds: number[];
  recommendationTmdbIds: number[];
}

// ============================================================
// Helpers
// ============================================================

const GENDER_MAP: Record<number, string> = {
  0: "Unknown",
  1: "Female",
  2: "Male",
  3: "Non-Binary",
};

/** TMDb uses 0 to mean "unknown" for budget/revenue; normalize to undefined. */
function toBigIntOrNull(value: number | undefined): bigint | undefined {
  if (!value || value <= 0) return undefined;
  return BigInt(value);
}

/** Pick the best YouTube trailer key (official Trailer preferred). */
function pickTrailer(details: TmdbMovieDetails): {
  key?: string;
  url?: string;
} {
  const videos = details.videos?.results ?? [];
  const youtube = videos.filter((v) => v.site === "YouTube");
  if (youtube.length === 0) return {};

  const officialTrailer = youtube.find(
    (v) => v.type === "Trailer" && v.official
  );
  const anyTrailer = youtube.find((v) => v.type === "Trailer");
  const anyTeaser = youtube.find((v) => v.type === "Teaser");
  const chosen = officialTrailer || anyTrailer || anyTeaser || youtube[0];

  return chosen
    ? {
        key: chosen.key,
        url: `https://www.youtube.com/watch?v=${chosen.key}`,
      }
    : {};
}

/**
 * Derive an age rating from release_dates. Prefer US theatrical (type 3),
 * then any US, then any non-empty certification globally.
 */
function pickAgeRating(details: TmdbMovieDetails): string | undefined {
  const groups = details.release_dates?.results ?? [];
  if (groups.length === 0) return undefined;

  const findCert = (iso?: string, type?: number) => {
    const group = groups.find((g) => (iso ? g.iso_3166_1 === iso : true));
    if (!group) return undefined;
    const entry = group.release_dates.find(
      (r) => (type === undefined || r.type === type) && r.certification?.trim()
    );
    return entry?.certification?.trim() || undefined;
  };

  return (
    findCert("US", 3) ||
    findCert("US") ||
    groups
      .flatMap((g) => g.release_dates)
      .map((r) => r.certification?.trim())
      .find((c) => c && c.length > 0 && c.length <= 10)
  );
}

/** Flatten watch/providers (per-country) into a deduped provider list. */
function mapProviders(
  details: TmdbMovieDetails
): MappedStreamingProvider[] {
  const countryMap = details["watch/providers"]?.results ?? {};
  // providerId -> { entry, bestTypeRank }
  const best = new Map<number, { entry: TmdbProviderEntry; rank: number }>();

  for (const group of Object.values(countryMap)) {
    if (!group) continue;
    const consider = (
      list: TmdbProviderEntry[] | undefined,
      type: ProviderType
    ) => {
      if (!list) return;
      const rank = PROVIDER_TYPE_RANK.indexOf(type);
      for (const entry of list) {
        const existing = best.get(entry.provider_id);
        if (!existing || rank < existing.rank) {
          best.set(entry.provider_id, { entry, rank });
        }
      }
    };
    consider(group.flatrate, "FLATRATE");
    consider(group.ads, "ADS");
    consider(group.free, "FREE");
    consider(group.rent, "RENT");
    consider(group.buy, "BUY");
  }

  return Array.from(best.values())
    .slice(0, MAX_PROVIDERS)
    .map(({ entry, rank }) => ({
      tmdbId: entry.provider_id,
      name: entry.provider_name.trim(),
      logoPath: entry.logo_path ?? null,
      type: PROVIDER_TYPE_RANK[rank],
    }));
}

function mapPersonBase(p: TmdbCastEntry | TmdbCrewEntry): MappedPerson {
  return {
    tmdbId: p.id,
    name: p.name,
    slug: generateSlug(p.name) || `person-${p.id}`,
    profilePath: p.profile_path ?? null,
    gender: p.gender !== undefined ? GENDER_MAP[p.gender] : undefined,
    popularity: p.popularity,
  };
}

function mapImages(details: TmdbMovieDetails): MappedImage[] {
  const out: MappedImage[] = [];
  const backdrops = (details.images?.backdrops ?? []).slice(0, MAX_IMAGES / 2);
  const posters = (details.images?.posters ?? []).slice(0, MAX_IMAGES / 2);
  const push = (img: TmdbImage, type: ImageType) => {
    if (!img.file_path) return;
    out.push({
      path: img.file_path,
      type,
      width: img.width,
      height: img.height,
      aspectRatio: img.aspect_ratio,
      language: img.iso_639_1 ?? undefined,
      voteAverage: img.vote_average,
      voteCount: img.vote_count,
    });
  };
  backdrops.forEach((i) => push(i, "BACKDROP"));
  posters.forEach((i) => push(i, "POSTER"));
  return out.slice(0, MAX_IMAGES);
}

// ============================================================
// Main entry point
// ============================================================

/**
 * Transform a full TMDb movie payload into importer-ready data.
 * Pure function — does not touch the database.
 */
export function mapMovie(details: TmdbMovieDetails): MappedMovie {
  const trailer = pickTrailer(details);
  const releaseDate = details.release_date
    ? new Date(details.release_date)
    : undefined;
  const releaseYear = releaseDate?.getFullYear();

  const genres: MappedGenre[] = (details.genres ?? [])
    .filter((g) => g.name)
    .map((g) => ({
      tmdbId: g.id,
      name: g.name,
      slug: generateSlug(g.name),
    }));

  const countries: MappedCountry[] = (details.production_countries ?? [])
    .filter((c) => c.iso_3166_1 && c.name)
    .map((c) => ({
      name: c.name,
      code: c.iso_3166_1,
      slug: generateSlug(c.name) || generateSlug(c.iso_3166_1),
    }));

  const languages: MappedLanguage[] = (details.spoken_languages ?? [])
    .filter((l) => l.iso_639_1 && (l.english_name || l.name))
    .map((l) => ({
      name: l.english_name || l.name,
      code: l.iso_639_1,
      nativeName: l.name !== l.english_name ? l.name : undefined,
      slug: generateSlug(l.english_name || l.name),
    }));

  const productionCompanies: MappedProductionCompany[] = (
    details.production_companies ?? []
  )
    .filter((c) => c.name)
    .map((c) => ({
      tmdbId: c.id,
      name: c.name.trim(),
      logoPath: c.logo_path ?? null,
      originCountry: c.origin_country,
    }));

  const cast: MappedCastMember[] = (details.credits?.cast ?? [])
    .filter((c) => c.id && c.name)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    .slice(0, MAX_CAST)
    .map((c) => ({
      ...mapPersonBase(c),
      character: c.character || undefined,
      order: c.order ?? 0,
      creditId: c.credit_id,
    }));

  // Crew: dedupe by person+department, keep Directors/Writers/Producers prioritized.
  const crewPriority = (job?: string) => {
    if (job === "Director") return 0;
    if (job === "Screenplay" || job === "Writer") return 1;
    if (job === "Producer") return 2;
    if (job === "Executive Producer") return 3;
    return 9;
  };
  const crew: MappedCrewMember[] = (details.credits?.crew ?? [])
    .filter((c) => c.id && c.name && c.department)
    .sort((a, b) => crewPriority(a.job) - crewPriority(b.job))
    .slice(0, MAX_CREW)
    .map((c) => ({
      ...mapPersonBase(c),
      department: c.department,
      job: c.job || undefined,
      creditId: c.credit_id,
    }));

  const status: MovieStatus = details.status
    ? STATUS_MAP[details.status] ?? "RELEASED"
    : "RELEASED";

  const baseTitle = details.title || details.original_title || `movie-${details.id}`;
  const slug = generateSlug(baseTitle) || `movie-${details.id}`;

  return {
    tmdbId: details.id,
    title: baseTitle,
    slug,
    originalTitle: details.original_title || undefined,
    tagline: details.tagline || undefined,
    overview: details.overview || "",
    posterPath: details.poster_path ?? null,
    backdropPath: details.backdrop_path ?? null,
    trailerKey: trailer.key,
    trailerUrl: trailer.url,
    runtime: details.runtime ?? undefined,
    releaseDate,
    releaseYear,
    budget: toBigIntOrNull(details.budget),
    revenue: toBigIntOrNull(details.revenue),
    status,
    ageRating: pickAgeRating(details),
    imdbId: details.imdb_id || undefined,
    // TMDb ratings are the same source as our tmdbRating/tmdbVotes fields.
    tmdbRating: details.vote_average ?? undefined,
    tmdbVotes: details.vote_count ?? undefined,
    popularity: details.popularity ?? undefined,
    homepage: details.homepage || undefined,
    collectionTmdbId: details.belongs_to_collection?.id,
    collectionName: details.belongs_to_collection?.name,
    genres,
    countries,
    languages,
    productionCompanies,
    streamingProviders: mapProviders(details),
    cast,
    crew,
    images: mapImages(details),
    similarTmdbIds: (details.similar?.results ?? [])
      .map((m) => m.id)
      .filter((id) => id !== details.id),
    recommendationTmdbIds: (details.recommendations?.results ?? [])
      .map((m) => m.id)
      .filter((id) => id !== details.id),
  };
}
