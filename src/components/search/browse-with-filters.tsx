// BrowseWithFilters - client component combining sidebar + movie grid

"use client";

import { useState, Suspense } from "react";
import { SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { MovieCard } from "@/components/movie/movie-card";
import { Pagination } from "@/components/ui/pagination";
import { FilterSidebar } from "@/components/search/filter-sidebar";
import { SORT_OPTIONS } from "@/lib/constants";
import { cn, formatNumber } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Film } from "lucide-react";

interface Movie {
  id: string;
  title: string;
  slug: string;
  posterPath?: string | null;
  releaseYear?: number | null;
  tmdbRating?: number | null;
  genres?: { genre: { name: string; slug: string } }[];
  isTrending?: boolean;
}

interface BrowseWithFiltersProps {
  movies: Movie[];
  total: number;
  page: number;
  totalPages: number;
}

export function BrowseWithFilters({
  movies,
  total,
  page,
  totalPages,
}: BrowseWithFiltersProps) {
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  return (
    <Suspense fallback={null}>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 flex-shrink-0">
          <div className="sticky top-24 bg-gray-900/50 backdrop-blur-sm rounded-xl border border-gray-800 p-5">
            <FilterSidebar />
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">
                Browse Movies
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                {formatNumber(total)} movies found
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setShowMobileFilters(true)}
                className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white"
              >
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </button>
              <SortDropdown />
            </div>
          </div>

          {/* Movies Grid */}
          {movies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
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
              <p className="text-gray-500 mb-4">
                Try adjusting your filters to find what you&apos;re looking for.
              </p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                baseUrl={typeof window !== "undefined" ? window.location.pathname : "/browse"}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowMobileFilters(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-gray-900 shadow-2xl overflow-y-auto animate-slide-down">
            <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-5 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-bold text-white">Filters</h2>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="p-2 rounded-lg hover:bg-gray-800 text-gray-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5">
              <FilterSidebar isMobile />
            </div>
            <div className="sticky bottom-0 bg-gray-900 border-t border-gray-800 p-4">
              <button
                onClick={() => setShowMobileFilters(false)}
                className="w-full py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
              >
                Show {formatNumber(total)} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </Suspense>
  );
}

function SortDropdown() {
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
    <div className={cn("relative", isPending && "opacity-60")}>
      <select
        value={currentSort}
        onChange={(e) => handleSortChange(e.target.value)}
        className="appearance-none bg-gray-800 border border-gray-700 text-white rounded-lg py-2.5 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
    </div>
  );
}
