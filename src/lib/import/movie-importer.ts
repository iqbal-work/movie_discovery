// ============================================================
// Movie importer — the engine
// Single entrypoint: runImport(). Used by both the cron route
// and the optional CLI helper.
//
// Flow per run:
//   1. Open an ImportLog (status RUNNING).
//   2. Ask Gemini to plan discovery (fallback: default plan).
//   3. Harvest candidate tmdb ids from each plan item, dedupe.
//   4. Slice to batchSize (default 40 / cron tick).
//   5. For each id: fetch TMDb details → mapMovie → upsert in a
//      $transaction (movie + relations). Idempotent on tmdbId.
//   6. If AI is configured and the movie lacks aiSummary, enrich it
//      and update the 4 SEO/AI fields. Never re-enrich.
//   7. Tally totals/errors; finalize the ImportLog.
//
// Idempotency: every entity is keyed by tmdbId. Re-runs refresh
// metrics (popularity/ratings/votes) and fill missing relations,
// but NEVER clobber aiSummary/seoTitle/seoDescription/seoKeywords
// you've already paid to generate.
// ============================================================

import prisma from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import {
  getMovieDetails,
  getNowPlaying,
  getPopular,
  getTrending,
  getUpcoming,
  discoverMovie,
  type TmdbMovieListItem,
} from "@/lib/tmdb/client";
import { mapMovie, type MappedMovie } from "@/lib/tmdb/mapper";
import { planDiscovery, enrichMovie, isAiConfigured } from "@/lib/ai/gemini";
import {
  defaultDiscoveryPlan,
  summarizePlan,
  type DiscoveryPlan,
} from "@/lib/import/discovery";

const DEFAULT_BATCH_SIZE = Number(process.env.IMPORT_BATCH_SIZE) || 40;

export interface RunImportOptions {
  /** Natural-language intent for Gemini orchestration. */
  intent?: string;
  /** Max movies to import this run. */
  batchSize?: number;
  /** If provided, append to an existing log instead of creating one. */
  logId?: string;
  /** Skip Gemini orchestration even if configured (use default plan). */
  useDefaultPlan?: boolean;
  /** Skip Gemini enrichment even if configured. */
  skipEnrichment?: boolean;
}

export interface RunImportResult {
  logId: string;
  status: "COMPLETED" | "FAILED";
  total: number;
  imported: number;
  errors: number;
  enriched: number;
  planSource: "gemini" | "default";
  note?: string;
  elapsedMs: number;
}

// ============================================================
// Step 3: harvest candidate ids from a plan item
// ============================================================

async function harvestCandidates(
  item: DiscoveryPlan
): Promise<TmdbMovieListItem[]> {
  const pages = Math.max(1, Math.min(item.pages ?? 1, 3));
  const out: TmdbMovieListItem[] = [];
  for (let page = 1; page <= pages; page++) {
    if (item.kind === "trending") {
      out.push(...(await getTrending(item.window || "week", page)));
    } else if (item.kind === "popular") {
      out.push(...(await getPopular(page)));
    } else if (item.kind === "now_playing") {
      out.push(...(await getNowPlaying(page)));
    } else if (item.kind === "upcoming") {
      out.push(...(await getUpcoming(page)));
    } else if (item.kind === "discover") {
      out.push(
        ...(await discoverMovie({
          sort: item.sort,
          region: item.region,
          withOriginCountry: item.withOriginCountry,
          withOriginalLanguage: item.withOriginalLanguage,
          minVoteCount: item.minVoteCount,
          minVoteAverage: item.minVoteAverage,
          year: item.year,
          page,
        }))
      );
    }
  }
  return out;
}

// ============================================================
// Step 5: persist one mapped movie (atomic $transaction)
// ============================================================

/**
 * Upsert a movie and all its relations in one transaction.
 * On an existing movie: refresh volatile metrics and fill any
 * missing relations, but leave AI/SEO fields untouched.
 * Returns the movie id (whether created or updated).
 */
async function persistMovie(mapped: MappedMovie): Promise<string> {
  const existing = await prisma.movie.findUnique({
    where: { tmdbId: mapped.tmdbId },
    select: { id: true, aiSummary: true },
  });
  const movieId = existing?.id;

  // --- Upsert reference entities (genres, countries, languages, etc.) ---
  // These are global and shared, so upsert them first and resolve ids.
  const genreIds = await Promise.all(
    mapped.genres.map((g) =>
      upsertByUniqueKey(
        () =>
          prisma.genre.upsert({
            where: { tmdbId: g.tmdbId },
            update: { name: g.name },
            create: { tmdbId: g.tmdbId, name: g.name, slug: g.slug },
            select: { id: true },
          }),
        () => prisma.genre.findUnique({ where: { name: g.name }, select: { id: true } })
      )
    )
  ).then((rows) => rows.map((r) => r?.id).filter(Boolean) as string[]);

  const countryIds = await Promise.all(
    mapped.countries.map((c) =>
      prisma.country.upsert({
        where: { code: c.code },
        update: { name: c.name },
        create: { name: c.name, code: c.code, slug: c.slug },
        select: { id: true },
      })
    )
  ).then((rows) => rows.map((r) => r?.id).filter(Boolean) as string[]);

  const languageIds = await Promise.all(
    mapped.languages.map((l) =>
      prisma.language.upsert({
        where: { code: l.code },
        update: { name: l.name },
        create: { name: l.name, code: l.code, slug: l.slug, nativeName: l.nativeName },
        select: { id: true },
      })
    )
  ).then((rows) => rows.map((r) => r?.id).filter(Boolean) as string[]);

  const companyMap = await Promise.all(
    mapped.productionCompanies.map((c) =>
      prisma.productionCompany.upsert({
        where: { tmdbId: c.tmdbId },
        update: { name: c.name },
        create: {
          tmdbId: c.tmdbId,
          name: c.name,
          logoPath: c.logoPath,
          originCountry: c.originCountry,
        },
        select: { id: true },
      })
    )
  ).then((rows) => rows.map((r) => r?.id).filter(Boolean) as string[]);

  const providerRows = await Promise.all(
    mapped.streamingProviders.map((p) =>
      prisma.streamingProvider.upsert({
        where: { tmdbId: p.tmdbId },
        update: { name: p.name },
        create: {
          tmdbId: p.tmdbId,
          name: p.name,
          logoPath: p.logoPath,
          type: p.type,
        },
        select: { id: true },
      })
    )
  );
  const providerIds = providerRows.map((r) => r!.id);

  // People: upsert by tmdbId (unique), with name-slug fallback.
  const personIds = new Map<number, string>();
  const allPeople = [
    ...mapped.cast.map((c) => ({ ...c, _kind: "cast" as const })),
    ...mapped.crew.map((c) => ({ ...c, _kind: "crew" as const })),
  ];
  for (const p of allPeople) {
    const row = await prisma.person.upsert({
      where: { tmdbId: p.tmdbId },
      update: {
        name: p.name,
        profilePath: p.profilePath,
        popularity: p.popularity,
      },
      create: {
        tmdbId: p.tmdbId,
        name: p.name,
        slug: p.slug,
        profilePath: p.profilePath,
        gender: p.gender,
        popularity: p.popularity,
      },
      select: { id: true },
    });
    personIds.set(p.tmdbId, row.id);
  }

  // --- Build the movie record ---
  const movieCreate: Prisma.MovieCreateInput = {
    tmdbId: mapped.tmdbId,
    title: mapped.title,
    slug: mapped.slug,
    originalTitle: mapped.originalTitle,
    tagline: mapped.tagline,
    overview: mapped.overview,
    posterPath: mapped.posterPath,
    backdropPath: mapped.backdropPath,
    trailerKey: mapped.trailerKey,
    trailerUrl: mapped.trailerUrl,
    runtime: mapped.runtime,
    releaseDate: mapped.releaseDate,
    releaseYear: mapped.releaseYear,
    budget: mapped.budget,
    revenue: mapped.revenue,
    status: mapped.status,
    ageRating: mapped.ageRating,
    imdbId: mapped.imdbId,
    tmdbRating: mapped.tmdbRating,
    tmdbVotes: mapped.tmdbVotes,
    popularity: mapped.popularity,
    homepage: mapped.homepage,
  };

  // Metrics-only update payload for existing movies (no AI/SEO clobbering).
  const movieMetricsUpdate: Prisma.MovieUpdateInput = {
    popularity: mapped.popularity,
    tmdbRating: mapped.tmdbRating,
    tmdbVotes: mapped.tmdbVotes,
    posterPath: mapped.posterPath,
    backdropPath: mapped.backdropPath,
    overview: mapped.overview,
    tagline: mapped.tagline,
    runtime: mapped.runtime,
    status: mapped.status,
    ageRating: mapped.ageRating,
    homepage: mapped.homepage,
    trailerKey: mapped.trailerKey,
    trailerUrl: mapped.trailerUrl,
    budget: mapped.budget,
    revenue: mapped.revenue,
  };

  // --- One transaction: movie upsert + connect/create relations ---
  await prisma.$transaction(async (tx) => {
    let id = movieId;

    if (id) {
      // Refresh metrics only.
      await tx.movie.update({ where: { id }, data: movieMetricsUpdate });
    } else {
      // Brand new movie — full create with relations.
      const created = await tx.movie.create({
        data: {
          ...movieCreate,
          genres:
            genreIds.length > 0
              ? { create: genreIds.map((genreId) => ({ genreId })) }
              : undefined,
          countries:
            countryIds.length > 0
              ? { create: countryIds.map((countryId) => ({ countryId })) }
              : undefined,
          languages:
            languageIds.length > 0
              ? { create: languageIds.map((languageId) => ({ languageId })) }
              : undefined,
          productionCompanies:
            companyMap.length > 0
              ? { create: companyMap.map((pcId) => ({ productionCompanyId: pcId })) }
              : undefined,
          streamingProviders:
            providerIds.length > 0
              ? {
                  create: mapped.streamingProviders
                    .map((p, i) => {
                      const spId = providerIds[i];
                      if (!spId) return null;
                      return { streamingProviderId: spId, type: p.type };
                    })
                    .filter((x): x is NonNullable<typeof x> => x !== null),
                }
              : undefined,
          cast:
            mapped.cast.length > 0
              ? {
                  create: mapped.cast
                    .map((c) => {
                      const personId = personIds.get(c.tmdbId);
                      if (!personId) return null;
                      return {
                        personId,
                        character: c.character,
                        order: c.order,
                        creditId: c.creditId,
                      };
                    })
                    .filter((x): x is NonNullable<typeof x> => x !== null),
                }
              : undefined,
          crew:
            mapped.crew.length > 0
              ? {
                  create: mapped.crew
                    .map((c) => {
                      const personId = personIds.get(c.tmdbId);
                      if (!personId) return null;
                      return {
                        personId,
                        department: c.department,
                        job: c.job,
                        creditId: c.creditId,
                      };
                    })
                    .filter((x): x is NonNullable<typeof x> => x !== null),
                }
              : undefined,
          images:
            mapped.images.length > 0
              ? {
                  create: mapped.images.map((img) => ({
                    path: img.path,
                    type: img.type,
                    width: img.width,
                    height: img.height,
                    aspectRatio: img.aspectRatio,
                    language: img.language,
                    voteAverage: img.voteAverage,
                    voteCount: img.voteCount,
                  })),
                }
              : undefined,
        },
      });
      id = created.id;
    }

    // For existing movies, fill missing relations only if empty (cheap fill
    // without clobbering manual edits). Wrapped in try/catch per-relation
    // because the unique join PKs can throw on conflicts — that's fine.
    if (movieId) {
      await fillMissingRelations(tx, movieId, mapped, {
        genreIds,
        countryIds,
        languageIds,
        companyIds: companyMap,
        providerIds,
        personIds,
      });
    }

    // Always (re)link similar/recommendations where both sides exist in our DB.
    if (id) {
      await linkRelated(tx, id, "similar", mapped.similarTmdbIds);
      await linkRelated(tx, id, "recommendations", mapped.recommendationTmdbIds);
    }
  });

  if (!movieId) throw new Error(`persistMovie: movie ${mapped.tmdbId} has no id`);
  return movieId;
}

// Some Prisma upsert helper that prefers tmdbId but falls back to name lookup.
async function upsertByUniqueKey<T extends { id: string }>(
  upsert: () => Promise<T>,
  fallbackFind: () => Promise<T | null>
): Promise<T | null> {
  try {
    return await upsert();
  } catch {
    // Could be a unique-name conflict from another region's slug.
    return fallbackFind();
  }
}

/**
 * For an existing movie, add relations only if the join table currently has
 * none for this relation type. Avoids duplicating but lets a partial earlier
 * import be completed by a later run.
 */
async function fillMissingRelations(
  tx: Prisma.TransactionClient,
  movieId: string,
  mapped: MappedMovie,
  refs: {
    genreIds: string[];
    countryIds: string[];
    languageIds: string[];
    companyIds: string[];
    providerIds: string[];
    personIds: Map<number, string>;
  }
) {
  const [genreCount, castCount] = await Promise.all([
    tx.movieGenre.count({ where: { movieId } }),
    tx.movieCast.count({ where: { movieId } }),
  ]);

  if (genreCount === 0 && refs.genreIds.length > 0) {
    await tx.movieGenre
      .createMany({
        data: refs.genreIds.map((genreId) => ({ movieId, genreId })),
        skipDuplicates: true,
      })
      .catch(() => {});
  }
  if (castCount === 0 && mapped.cast.length > 0) {
    for (const c of mapped.cast) {
      const personId = refs.personIds.get(c.tmdbId);
      if (!personId) continue;
      await tx.movieCast
        .create({
          data: { movieId, personId, character: c.character, order: c.order, creditId: c.creditId },
        })
        .catch(() => {});
    }
  }
  // (Countries/languages/companies/providers left to refresh-on-create only,
  // to avoid PK conflict churn on every re-run. They rarely change.)
}

/** Connect similar/recommendation edges where both endpoints exist in our DB. */
async function linkRelated(
  tx: Prisma.TransactionClient,
  movieId: string,
  type: "similar" | "recommendations",
  tmdbIds: number[]
) {
  if (tmdbIds.length === 0) return;
  const targets = await tx.movie.findMany({
    where: { tmdbId: { in: tmdbIds } },
    select: { id: true },
  });
  for (const t of targets) {
    try {
      if (type === "similar") {
        await tx.movieSimilar.create({
          data: { movieId, similarMovieId: t.id },
        });
      } else {
        await tx.movieRecommendation.create({
          data: { movieId, recommendedMovieId: t.id },
        });
      }
    } catch {
      // Edge already exists — ignore.
    }
  }
}

// ============================================================
// Main entrypoint
// ============================================================

export async function runImport(opts: RunImportOptions = {}): Promise<RunImportResult> {
  const started = Date.now();
  const batchSize = opts.batchSize ?? DEFAULT_BATCH_SIZE;
  const intent =
    opts.intent ||
    "Import trending and top-rated movies from major worldwide cinema markets";

  // --- Open log ---
  let logId = opts.logId;
  const planNote: string[] = [];

  if (!logId) {
    const log = await prisma.importLog.create({
      data: { type: "tmdb_auto", status: "RUNNING", total: 0 },
    });
    logId = log.id;
  } else {
    await prisma.importLog.update({
      where: { id: logId },
      data: { status: "RUNNING", startedAt: new Date() },
    });
  }

  try {
    // --- Plan ---
    const planResult = opts.useDefaultPlan
      ? { plan: defaultDiscoveryPlan(), source: "default" as const, note: undefined }
      : await planDiscovery(intent);
    if (planResult.note) planNote.push(planResult.note);

    // --- Harvest candidates ---
    const seen = new Set<number>();
    const candidateIds: number[] = [];
    for (const item of planResult.plan) {
      if (candidateIds.length >= batchSize * 2) break; // over-fetch a little, then slice
      try {
        const items = await harvestCandidates(item);
        for (const m of items) {
          if (m.id && !seen.has(m.id)) {
            seen.add(m.id);
            candidateIds.push(m.id);
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        planNote.push(`harvest ${item.kind}:${item.region || ""} failed (${msg.slice(0, 80)})`);
      }
    }

    const ids = candidateIds.slice(0, batchSize);
    await prisma.importLog.update({
      where: { id: logId },
      data: { total: ids.length },
    });

    // --- Import each movie ---
    let imported = 0;
    let errors = 0;
    let enriched = 0;
    const aiOn = isAiConfigured() && !opts.skipEnrichment;

    for (const id of ids) {
      try {
        const details = await getMovieDetails(id);
        const mapped = mapMovie(details);
        const movieId = await persistMovie(mapped);
        imported++;

        // --- Enrich (only if missing) ---
        if (aiOn) {
          const needsEnrich = await prisma.movie.findUnique({
            where: { id: movieId },
            select: { aiSummary: true },
          });
          if (!needsEnrich?.aiSummary) {
            const enrichment = await enrichMovie({
              title: mapped.title,
              releaseYear: mapped.releaseYear,
              tagline: mapped.tagline,
              overview: mapped.overview,
              genres: mapped.genres.map((g) => g.name),
            });
            if (enrichment) {
              await prisma.movie.update({
                where: { id: movieId },
                data: {
                  aiSummary: enrichment.aiSummary,
                  seoTitle: enrichment.seoTitle,
                  seoDescription: enrichment.seoDescription,
                  seoKeywords: enrichment.seoKeywords,
                },
              });
              enriched++;
            }
          }
        }

        // Update running tally so the admin UI can show progress mid-run.
        if (imported % 5 === 0) {
          await prisma.importLog.update({
            where: { id: logId },
            data: { imported, errors },
          });
        }
      } catch (err) {
        errors++;
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`[import] tmdbId=${id} failed: ${msg.slice(0, 150)}`);
      }
    }

    const elapsedMs = Date.now() - started;
    const message =
      `${summarizePlan(planResult.plan)} → ${imported} imported, ${errors} errors` +
      (aiOn ? `, ${enriched} enriched` : "") +
      (planNote.length > 0 ? `. ${planNote.join("; ")}` : "");

    await prisma.importLog.update({
      where: { id: logId },
      data: {
        status: "COMPLETED",
        imported,
        errors,
        finishedAt: new Date(),
        message,
      },
    });

    return {
      logId,
      status: "COMPLETED",
      total: ids.length,
      imported,
      errors,
      enriched,
      planSource: planResult.source,
      note: planNote.join("; ") || undefined,
      elapsedMs,
    };
  } catch (err) {
    // Fatal — mark the log FAILED but don't lose the error.
    const msg = err instanceof Error ? err.message : String(err);
    await prisma.importLog.update({
      where: { id: logId },
      data: {
        status: "FAILED",
        finishedAt: new Date(),
        message: `FATAL: ${msg.slice(0, 500)}`,
      },
    });
    return {
      logId,
      status: "FAILED",
      total: 0,
      imported: 0,
      errors: 1,
      enriched: 0,
      planSource: "default",
      note: msg,
      elapsedMs: Date.now() - started,
    };
  }
}
