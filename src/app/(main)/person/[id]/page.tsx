// Person (Actor/Director) Detail Page

import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, Award, Star } from "lucide-react";
import prisma from "@/lib/prisma";
import { getPersonByIdOrSlug } from "@/lib/api-utils";
import { formatDate, getTmdbImage, truncate } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { MovieCard } from "@/components/movie/movie-card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const person = await getPersonByIdOrSlug(id);
  if (!person) return { title: "Person Not Found" };

  return {
    title: `${person.name} - Biography, Movies & More`,
    description: person.biography
      ? truncate(person.biography, 160)
      : `Explore the filmography and biography of ${person.name} on ${APP_NAME}.`,
    openGraph: {
      title: `${person.name} | ${APP_NAME}`,
      description: truncate(person.biography || "", 200),
      images: person.profilePath
        ? [{ url: getTmdbImage(person.profilePath, "w780") }]
        : undefined,
    },
  };
}

export default async function PersonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const person = await getPersonByIdOrSlug(id);
  if (!person) notFound();

  // Separate acting and directing credits
  const actingCredits = person.castCredits.map((c) => c.movie);
  const directingCredits = person.crewCredits
    .filter((c) => c.job === "Director")
    .map((c) => c.movie);

  // Deduplicate movies
  const allMovies = [...actingCredits, ...directingCredits];
  const seenIds = new Set<string>();
  const uniqueMovies = allMovies.filter((m) => {
    if (seenIds.has(m.id)) return false;
    seenIds.add(m.id);
    return true;
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: person.name,
            image: person.profilePath
              ? getTmdbImage(person.profilePath, "original")
              : undefined,
            birthDate: person.birthDate?.toISOString(),
            birthPlace: person.placeOfBirth,
            jobTitle: "Actor",
            description: person.biography,
          }),
        }}
      />

      <div className="min-h-screen">
        {/* Hero Banner */}
        <div className="relative h-[300px] md:h-[400px]">
          <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-950" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent" />
        </div>

        <div className="max-w-[1400px] mx-auto px-4 md:px-6 -mt-32 md:-mt-40 relative z-10">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Profile Photo */}
            <div className="flex-shrink-0 mx-auto md:mx-0">
              <div className="w-[200px] h-[200px] md:w-[250px] md:h-[300px] rounded-xl overflow-hidden shadow-2xl ring-2 ring-gray-700">
                {person.profilePath ? (
                  <Image
                    src={getTmdbImage(person.profilePath, "h632")}
                    alt={person.name}
                    width={250}
                    height={300}
                    className="w-full h-full object-cover"
                    priority
                  />
                ) : (
                  <div className="w-full h-full bg-gray-800 flex items-center justify-center text-gray-500 text-6xl font-bold">
                    {person.name.charAt(0)}
                  </div>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-white">
                {person.name}
              </h1>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-300">
                {person.birthDate && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {formatDate(person.birthDate)}
                    {person.deathDate && ` — ${formatDate(person.deathDate)}`}
                  </span>
                )}
                {person.placeOfBirth && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {person.placeOfBirth}
                  </span>
                )}
                {person.popularity && (
                  <Badge variant="secondary">
                    <Star className="h-3 w-3 mr-1" />
                    Popularity: {person.popularity.toFixed(0)}
                  </Badge>
                )}
              </div>

              {/* Known For */}
              {person.knownFor && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                    Known For
                  </h3>
                  <p className="text-white mt-1">{person.knownFor}</p>
                </div>
              )}

              {/* Biography */}
              {person.biography && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                    Biography
                  </h3>
                  <p className="text-gray-300 leading-relaxed whitespace-pre-line">
                    {person.biography}
                  </p>
                </div>
              )}

              {/* External Links */}
              <div className="flex items-center gap-3">
                {person.imdbId && (
                  <a
                    href={`https://www.imdb.com/name/${person.imdbId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-yellow-500/20 text-yellow-400 rounded-lg text-sm font-medium hover:bg-yellow-500/30 transition-colors"
                  >
                    IMDb
                  </a>
                )}
                {person.homepage && (
                  <a
                    href={person.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-primary-500/20 text-primary-400 rounded-lg text-sm font-medium hover:bg-primary-500/30 transition-colors"
                  >
                    Website
                  </a>
                )}
              </div>

              {/* Awards */}
              {person.awards && person.awards.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {person.awards.slice(0, 5).map((award, i) => (
                    <Badge key={i} variant="warning" className="gap-1">
                      <Award className="h-3 w-3" /> {award}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Acting Credits */}
          {actingCredits.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">
                Acting ({actingCredits.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                {actingCredits.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    id={movie.id}
                    title={movie.title}
                    slug={movie.slug}
                    posterPath={movie.posterPath}
                    releaseYear={movie.releaseYear}
                    tmdbRating={movie.tmdbRating}
                    genres={movie.genres}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Directing Credits */}
          {directingCredits.length > 0 && (
            <section className="mt-12 mb-8">
              <h2 className="text-xl md:text-2xl font-bold text-white mb-6">
                Directing ({directingCredits.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                {directingCredits.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    id={movie.id}
                    title={movie.title}
                    slug={movie.slug}
                    posterPath={movie.posterPath}
                    releaseYear={movie.releaseYear}
                    tmdbRating={movie.tmdbRating}
                    genres={movie.genres}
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
