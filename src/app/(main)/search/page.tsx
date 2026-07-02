// Search page - full-text search with results display
// /search?q=...

import { Metadata } from "next";
import Link from "next/link";
import { Search as SearchIcon, Film, Users } from "lucide-react";
import prisma from "@/lib/prisma";
import { MovieCard, PersonCard } from "@/components/movie/movie-card";
import { Pagination } from "@/components/ui/pagination";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Search Movies, TV Shows, Actors & Directors",
  description: "Search through thousands of movies, TV shows, actors, and directors.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; type?: string }>;
}) {
  const { q, page: pageParam, type } = await searchParams;
  const query = q?.trim() || "";
  const page = parseInt(pageParam || "1");

  if (!query) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <SearchIcon className="h-16 w-16 text-gray-600 mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">Search MovieHub</h1>
        <p className="text-gray-400 text-center max-w-md">
          Find movies, TV shows, actors, directors, and more. Start typing in the
          search bar above.
        </p>
      </div>
    );
  }

  const skip = (page - 1) * DEFAULT_PAGE_SIZE;

  // Search movies and people in parallel
  const [movies, people, movieCount, personCount] = await Promise.all([
    prisma.movie.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { originalTitle: { contains: query, mode: "insensitive" } },
          { overview: { contains: query, mode: "insensitive" } },
          { tagline: { contains: query, mode: "insensitive" } },
        ],
      },
      orderBy: { popularity: "desc" },
      skip: type === "people" ? 0 : skip,
      take: type === "people" ? 0 : DEFAULT_PAGE_SIZE,
      include: { genres: { include: { genre: true } } },
    }),
    prisma.person.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { biography: { contains: query, mode: "insensitive" } },
          { knownFor: { contains: query, mode: "insensitive" } },
        ],
      },
      orderBy: { popularity: "desc" },
      take: 12,
    }),
    prisma.movie.count({
      where: {
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { originalTitle: { contains: query, mode: "insensitive" } },
        ],
      },
    }),
    prisma.person.count({
      where: {
        name: { contains: query, mode: "insensitive" },
      },
    }),
  ]);

  const totalPages = Math.ceil(movieCount / DEFAULT_PAGE_SIZE);

  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        {/* Search Header */}
        <div className="mb-8">
          <nav className="mb-4 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span className="mx-2">›</span>
            <span className="text-white">Search</span>
          </nav>
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Search results for &ldquo;{query}&rdquo;
          </h1>
          <p className="text-gray-400 mt-2 text-sm">
            Found {movieCount} movies and {personCount} people
          </p>
        </div>

        {/* People Results */}
        {people.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <Users className="h-5 w-5 text-gray-400" />
              <h2 className="text-xl font-bold text-white">
                People ({personCount})
              </h2>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-12 gap-4 md:gap-5">
              {people.map((person) => (
                <PersonCard
                  key={person.id}
                  id={person.id}
                  name={person.name}
                  profilePath={person.profilePath}
                  knownFor={person.knownFor || undefined}
                />
              ))}
            </div>
          </section>
        )}

        {/* Movie Results */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Film className="h-5 w-5 text-gray-400" />
            <h2 className="text-xl font-bold text-white">
              Movies & TV Shows ({movieCount})
            </h2>
          </div>

          {movies.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                {movies.map((movie) => (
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

              {totalPages > 1 && (
                <div className="mt-12">
                  <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    baseUrl={`/search?q=${encodeURIComponent(query)}`}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Film className="h-16 w-16 text-gray-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-300 mb-2">
                No movies found
              </h3>
              <p className="text-gray-500">
                Try different keywords or check your spelling.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
