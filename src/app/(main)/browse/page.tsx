// Browse page - main discovery page with advanced filters
// /browse

import { Metadata } from "next";
import { getPaginatedMovies, buildOrderByClause } from "@/lib/api-utils";
import { buildMovieWhereClause } from "@/lib/api-utils";
import { DEFAULT_PAGE_SIZE, SORT_OPTIONS } from "@/lib/constants";
import { BrowseWithFilters } from "@/components/search/browse-with-filters";

export const metadata: Metadata = {
  title: "Browse Movies & TV Shows - Discover New Films",
  description:
    "Browse and filter thousands of movies and TV shows by genre, country, language, year, rating, runtime, and more. Find your next favorite film.",
};

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const sort = params.sort || "popularity.desc";

  const where = buildMovieWhereClause({
    genre: params.genres?.split(",")[0],
    country: params.countries?.split(",")[0],
    language: params.languages?.split(",")[0],
    yearFrom: params.yearFrom,
    yearTo: params.yearTo,
    ratingFrom: params.ratingFrom,
    ratingTo: params.ratingTo,
    runtimeFrom: params.runtimeFrom,
    runtimeTo: params.runtimeTo,
    ageRating: params.ageRating,
  });

  const result = await getPaginatedMovies(
    page,
    DEFAULT_PAGE_SIZE,
    where,
    buildOrderByClause(sort)
  );

  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <nav className="mb-6 text-sm text-gray-400">
          <a href="/" className="hover:text-white transition-colors">Home</a>
          <span className="mx-2">›</span>
          <span className="text-white">Browse</span>
        </nav>

        <BrowseWithFilters
          movies={result.items}
          total={result.total}
          page={page}
          totalPages={result.totalPages}
        />
      </div>
    </div>
  );
}
