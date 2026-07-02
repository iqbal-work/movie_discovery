// Movie Detail Page - Full movie information display

import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Star,
  Calendar,
  Clock,
  Globe,
  DollarSign,
  Award,
  Play,
  Heart,
  Bookmark,
  Share2,
  ExternalLink,
  Tv,
} from "lucide-react";
import prisma from "@/lib/prisma";
import { incrementViewCount } from "@/lib/api-utils";
import {
  formatDate,
  formatCurrency,
  formatRuntime,
  formatNumber,
  getTmdbImage,
  truncate,
} from "@/lib/utils";
import { APP_NAME, APP_URL } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { Button } from "@/components/ui/button";
import { MovieCard } from "@/components/movie/movie-card";
import { PersonCard } from "@/components/movie/movie-card";

// Generate static params for known movies
export async function generateStaticParams() {
  const movies = await prisma.movie.findMany({
    select: { id: true },
    take: 100,
  });
  return movies.map((m) => ({ id: m.id }));
}

// Dynamic metadata for SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const movie = await prisma.movie.findUnique({
    where: { id },
    select: {
      title: true,
      seoTitle: true,
      seoDescription: true,
      seoKeywords: true,
      overview: true,
      posterPath: true,
      releaseYear: true,
      tmdbRating: true,
      genres: { include: { genre: true } },
    },
  });

  if (!movie) return { title: "Movie Not Found" };

  return {
    title: movie.seoTitle || `${movie.title} (${movie.releaseYear || ""})`,
    description: movie.seoDescription || truncate(movie.overview, 160),
    keywords: movie.seoKeywords.length > 0 ? movie.seoKeywords : undefined,
    openGraph: {
      title: `${movie.title} | ${APP_NAME}`,
      description: truncate(movie.overview, 200),
      images: movie.posterPath
        ? [{ url: getTmdbImage(movie.posterPath, "w780") }]
        : undefined,
      type: "video.movie",
    },
    twitter: {
      card: "summary_large_image",
      title: movie.title,
      description: truncate(movie.overview, 200),
      images: movie.posterPath
        ? [getTmdbImage(movie.posterPath, "w780")]
        : undefined,
    },
  };
}

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const movie = await prisma.movie.findFirst({
    where: { id },
    include: {
      genres: { include: { genre: true } },
      countries: { include: { country: true } },
      languages: { include: { language: true } },
      cast: { include: { person: true }, orderBy: { order: "asc" }, take: 30 },
      crew: { include: { person: true }, take: 30 },
      streamingProviders: { include: { streamingProvider: true } },
      similarMovies: {
        include: {
          similarMovie: { include: { genres: { include: { genre: true } } } },
        },
        take: 12,
      },
      recommendations: {
        include: {
          recommendedMovie: { include: { genres: { include: { genre: true } } } },
        },
        take: 12,
      },
      seasons: {
        include: { episodes: { orderBy: { episodeNumber: "asc" } } },
        orderBy: { seasonNumber: "asc" },
      },
      images: { take: 12 },
      productionCompanies: { include: { productionCompany: true } },
    },
  });

  if (!movie) notFound();

  // Increment view count (fire and forget)
  incrementViewCount(movie.id).catch(() => {});

  const directors = movie.crew.filter((c) => c.job === "Director");
  const writers = movie.crew.filter(
    (c) =>
      c.department === "Writing" ||
      c.job === "Writer" ||
      c.job === "Screenplay"
  );
  const producers = movie.crew.filter((c) => c.job === "Producer");
  const isTvShow = movie.seasons && movie.seasons.length > 0;

  return (
    <>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": isTvShow ? "TVSeries" : "Movie",
            name: movie.title,
            description: movie.overview,
            image: movie.posterPath
              ? getTmdbImage(movie.posterPath, "original")
              : undefined,
            datePublished: movie.releaseDate?.toISOString(),
            director: directors.map((d) => ({
              "@type": "Person",
              name: d.person.name,
            })),
            actor: movie.cast.slice(0, 5).map((c) => ({
              "@type": "Person",
              name: c.person.name,
            })),
            genre: movie.genres.map((g) => g.genre.name),
            aggregateRating: movie.tmdbRating
              ? {
                  "@type": "AggregateRating",
                  ratingValue: movie.tmdbRating,
                  bestRating: 10,
                  ratingCount: movie.tmdbVotes || 0,
                }
              : undefined,
          }),
        }}
      />

      <div className="min-h-screen">
        {/* Backdrop */}
        <div className="relative h-[400px] md:h-[500px] lg:h-[600px]">
          {movie.backdropPath ? (
            <Image
              src={getTmdbImage(movie.backdropPath, "original")}
              alt={movie.title}
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-gray-950/30" />

          {/* Trailer play button */}
          {movie.trailerKey && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <a
                href={`https://www.youtube.com/watch?v=${movie.trailerKey}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-20 h-20 rounded-full bg-primary-600/80 backdrop-blur-sm flex items-center justify-center hover:bg-primary-600 hover:scale-110 transition-all"
              >
                <Play className="h-8 w-8 text-white ml-1" fill="white" />
              </a>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 -mt-40 md:-mt-52 relative z-10">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Poster */}
            <div className="flex-shrink-0 mx-auto lg:mx-0">
              <div className="w-[250px] md:w-[300px] rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                <Image
                  src={getTmdbImage(movie.posterPath, "w500")}
                  alt={movie.title}
                  width={300}
                  height={450}
                  className="w-full h-auto object-cover"
                  priority
                />
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-3 mt-4 justify-center lg:justify-start">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Heart className="h-4 w-4" /> Favorite
                </Button>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Bookmark className="h-4 w-4" /> Watchlist
                </Button>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Share2 className="h-4 w-4" /> Share
                </Button>
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0 space-y-6">
              {/* Title & Tagline */}
              <div>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white">
                  {movie.title}
                </h1>
                {movie.tagline && (
                  <p className="text-lg text-gray-400 italic mt-2">
                    &ldquo;{movie.tagline}&rdquo;
                  </p>
                )}
              </div>

              {/* Meta Row */}
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-300">
                {movie.releaseDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {formatDate(movie.releaseDate)}
                  </span>
                )}
                {movie.runtime && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {formatRuntime(movie.runtime)}
                  </span>
                )}
                {movie.ageRating && (
                  <Badge variant="outline">{movie.ageRating}</Badge>
                )}
                {movie.tmdbRating && (
                  <StarRating rating={movie.tmdbRating} size="md" />
                )}
                {movie.imdbRating && (
                  <a
                    href={`https://www.imdb.com/title/${movie.imdbId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-yellow-400 hover:text-yellow-300"
                  >
                    <Star className="h-4 w-4 fill-current" />
                    IMDb: {movie.imdbRating.toFixed(1)}
                  </a>
                )}
              </div>

              {/* Genres */}
              <div className="flex flex-wrap gap-2">
                {movie.genres.map((mg) => (
                  <Link
                    key={mg.genre.slug}
                    href={`/movies/genre/${mg.genre.slug}`}
                  >
                    <Badge variant="secondary">{mg.genre.name}</Badge>
                  </Link>
                ))}
              </div>

              {/* Synopsis */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-white">Synopsis</h2>
                <p className="text-gray-300 leading-relaxed">
                  {movie.overview}
                </p>
              </div>

              {/* Streaming Availability */}
              {movie.streamingProviders.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Tv className="h-5 w-5" /> Where to Stream
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {movie.streamingProviders.map((sp) => (
                      <div
                        key={sp.streamingProvider.id}
                        className="flex items-center gap-2 bg-gray-800/50 rounded-lg p-3 border border-gray-700"
                      >
                        {sp.streamingProvider.logoPath && (
                          <Image
                            src={getTmdbImage(
                              sp.streamingProvider.logoPath,
                              "w92"
                            )}
                            alt={sp.streamingProvider.name}
                            width={40}
                            height={40}
                            className="rounded"
                          />
                        )}
                        <span className="text-sm text-gray-300">
                          {sp.streamingProvider.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Info Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {movie.budget && movie.budget > 0 && (
                  <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Budget
                    </p>
                    <p className="text-white font-semibold mt-1 flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      {formatCurrency(Number(movie.budget))}
                    </p>
                  </div>
                )}
                {movie.revenue && movie.revenue > 0 && (
                  <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Revenue
                    </p>
                    <p className="text-white font-semibold mt-1 flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      {formatCurrency(Number(movie.revenue))}
                    </p>
                  </div>
                )}
                {movie.countries.length > 0 && (
                  <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Country
                    </p>
                    <p className="text-white font-semibold mt-1 flex items-center gap-1">
                      <Globe className="h-4 w-4" />
                      {movie.countries
                        .map((c) => c.country.name)
                        .join(", ")}
                    </p>
                  </div>
                )}
                {movie.languages.length > 0 && (
                  <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Language
                    </p>
                    <p className="text-white font-semibold mt-1">
                      {movie.languages
                        .map((l) => l.language.name)
                        .join(", ")}
                    </p>
                  </div>
                )}
                {movie.productionCompanies.length > 0 && (
                  <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50 col-span-2 md:col-span-1">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Production
                    </p>
                    <p className="text-white font-semibold mt-1">
                      {movie.productionCompanies
                        .slice(0, 3)
                        .map((pc) => pc.productionCompany.name)
                        .join(", ")}
                    </p>
                  </div>
                )}
                {movie.awards.length > 0 && (
                  <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Awards
                    </p>
                    <p className="text-white font-semibold mt-1 flex items-center gap-1">
                      <Award className="h-4 w-4" />
                      {movie.awards.length} awards
                    </p>
                  </div>
                )}
              </div>

              {/* Homepage link */}
              {movie.homepage && (
                <a
                  href={movie.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary-400 hover:text-primary-300 transition-colors"
                >
                  <ExternalLink className="h-4 w-4" /> Official Website
                </a>
              )}
            </div>
          </div>

          {/* Cast Section */}
          {movie.cast.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">
                Top Billed Cast
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 md:gap-6">
                {movie.cast.slice(0, 16).map((cast) => (
                  <PersonCard
                    key={cast.person.id}
                    id={cast.person.id}
                    name={cast.person.name}
                    profilePath={cast.person.profilePath}
                    knownFor={cast.character}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Crew Section */}
          {(directors.length > 0 || writers.length > 0 || producers.length > 0) && (
            <section className="mt-12">
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">
                Crew
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {directors.map((c) => (
                  <div
                    key={c.person.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-gray-800/30 border border-gray-700/50"
                  >
                    <Link href={`/person/${c.person.id}`}>
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-700">
                        <Image
                          src={getTmdbImage(c.person.profilePath, "w185")}
                          alt={c.person.name}
                          width={64}
                          height={64}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </Link>
                    <div>
                      <Link
                        href={`/person/${c.person.id}`}
                        className="font-medium text-white hover:text-primary-400 transition-colors"
                      >
                        {c.person.name}
                      </Link>
                      <p className="text-sm text-gray-400">Director</p>
                    </div>
                  </div>
                ))}
                {writers.slice(0, 6).map((c) => (
                  <div
                    key={c.person.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-gray-800/30 border border-gray-700/50"
                  >
                    <Link href={`/person/${c.person.id}`}>
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-700">
                        <Image
                          src={getTmdbImage(c.person.profilePath, "w185")}
                          alt={c.person.name}
                          width={64}
                          height={64}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </Link>
                    <div>
                      <Link
                        href={`/person/${c.person.id}`}
                        className="font-medium text-white hover:text-primary-400 transition-colors"
                      >
                        {c.person.name}
                      </Link>
                      <p className="text-sm text-gray-400">{c.job || "Writer"}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TV Seasons Section */}
          {isTvShow && movie.seasons && (
            <section className="mt-12">
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">
                Seasons
              </h2>
              <div className="space-y-4">
                {movie.seasons.map((season) => (
                  <div
                    key={season.id}
                    className="bg-gray-800/30 rounded-xl border border-gray-700/50 overflow-hidden"
                  >
                    <button
                      className="w-full flex items-center gap-4 p-4 text-left hover:bg-gray-800/50 transition-colors"
                    >
                      <div className="w-20 h-28 rounded-lg overflow-hidden bg-gray-700 flex-shrink-0">
                        {season.posterPath ? (
                          <Image
                            src={getTmdbImage(season.posterPath, "w185")}
                            alt={`Season ${season.seasonNumber}`}
                            width={80}
                            height={112}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                            S{season.seasonNumber}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white">
                          Season {season.seasonNumber}
                          {season.name && `: ${season.name}`}
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">
                          {season.episodeCount || season.episodes?.length || 0}{" "}
                          episodes
                        </p>
                        {season.overview && (
                          <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                            {season.overview}
                          </p>
                        )}
                        {season.airDate && (
                          <p className="text-xs text-gray-500 mt-1">
                            {formatDate(season.airDate)}
                          </p>
                        )}
                      </div>
                    </button>
                    {/* Episodes */}
                    {season.episodes && season.episodes.length > 0 && (
                      <div className="px-4 pb-4 space-y-2">
                        {season.episodes.map((ep) => (
                          <div
                            key={ep.id}
                            className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/30"
                          >
                            <span className="text-sm font-mono text-gray-500 w-8">
                              E{ep.episodeNumber.toString().padStart(2, "0")}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-white font-medium truncate">
                                {ep.name}
                              </p>
                              {ep.overview && (
                                <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">
                                  {ep.overview}
                                </p>
                              )}
                            </div>
                            {ep.runtime && (
                              <span className="text-xs text-gray-500 flex-shrink-0">
                                {ep.runtime}m
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Similar Movies */}
          {movie.similarMovies.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">
                Similar Movies
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
                {movie.similarMovies.map((sm) => (
                  <MovieCard
                    key={sm.similarMovie.id}
                    id={sm.similarMovie.id}
                    title={sm.similarMovie.title}
                    slug={sm.similarMovie.slug}
                    posterPath={sm.similarMovie.posterPath}
                    releaseYear={sm.similarMovie.releaseYear}
                    tmdbRating={sm.similarMovie.tmdbRating}
                    genres={sm.similarMovie.genres}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Recommendations */}
          {movie.recommendations.length > 0 && (
            <section className="mt-12 mb-8">
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">
                You Might Also Like
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
                {movie.recommendations.map((rm) => (
                  <MovieCard
                    key={rm.recommendedMovie.id}
                    id={rm.recommendedMovie.id}
                    title={rm.recommendedMovie.title}
                    slug={rm.recommendedMovie.slug}
                    posterPath={rm.recommendedMovie.posterPath}
                    releaseYear={rm.recommendedMovie.releaseYear}
                    tmdbRating={rm.recommendedMovie.tmdbRating}
                    genres={rm.recommendedMovie.genres}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
