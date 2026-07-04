// BrowsePageClient - shared client component for listing pages
// Displays sort dropdown, movie grid, and pagination

"use client";

import { useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MovieCard } from "@/components/movie/movie-card";
import { Pagination } from "@/components/ui/pagination";
import { SORT_OPTIONS } from "@/lib/constants";
import { formatNumber } from "@/lib/utils";
import { ChevronDown, Film } from "lucide-react";

interface Movie {
  id: string;
  title: string;
  slug: string;
  posterPath?: string | null;
  releaseDate?: string | Date | null;
  releaseYear?: number | null;
  tmdbRating?: number | null;
  genres?: { genre: { name: string; slug: string } }[];
  isTrending?: boolean;
}

interface BrowsePageClientProps {
  title: string;
  description?: string;
  movies: Movie[];
  total: number;
  page: number;
  totalPages: number;
  baseUrl: string;
}

export function BrowsePageClient({
  title,
  description,
  movies,
  total,
  page,
  totalPages,
  baseUrl,
}: BrowsePageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentSort = searchParams.get("sort") || "popularity.desc";

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", value);
    params.delete("page");
    startTransition(() => {
      router.push(`${window.location.pathname}?${params.toString()}`);
    });
  };

  return (
    <div className={isPending ? "opacity-60 pointer-events-none" : ""}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">{title}</h1>
          {description && (
            <p className="text-gray-400 mt-1 text-sm">{description}</p>
          )}
          <p className="text-gray-500 text-sm mt-2">
            {formatNumber(total)} movies found
          </p>
        </div>

        {/* Sort Dropdown */}
        <div className="relative">
          <label className="block text-xs text-gray-400 mb-1">Sort By</label>
          <div className="relative">
            <select
              value={currentSort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="appearance-none w-full sm:w-auto bg-gray-800 border border-gray-700 text-white rounded-lg py-2.5 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Movies Grid */}
      {movies.length > 0 ? (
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
              isTrending={movie.isTrending}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Film className="h-16 w-16 text-gray-600 mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">
            No movies found
          </h3>
          <p className="text-gray-500">
            Try adjusting your filters or check back later.
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            baseUrl={baseUrl}
          />
        </div>
      )}
    </div>
  );
}
