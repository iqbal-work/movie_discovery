// MovieRow component - horizontal scrollable row of movies
// Used on homepage for different categories

"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MovieCard } from "@/components/movie/movie-card";
import { MovieRowSkeleton } from "@/components/ui/skeleton";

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

interface MovieRowProps {
  title: string;
  movies: Movie[];
  href?: string;
  variant?: "default" | "compact" | "horizontal";
  isLoading?: boolean;
}

export function MovieRow({
  title,
  movies,
  href,
  variant = "default",
  isLoading = false,
}: MovieRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.75;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  if (isLoading) {
    return (
      <section className="py-6">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6">
          <div className="h-8 w-48 bg-gray-800 rounded-lg mb-4 animate-pulse" />
          <MovieRowSkeleton count={6} />
        </div>
      </section>
    );
  }

  if (!movies || movies.length === 0) return null;

  return (
    <section className="py-6">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        {/* Row Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-white">{title}</h2>
          {href && (
            <a
              href={href}
              className="text-sm text-primary-400 hover:text-primary-300 font-medium transition-colors"
            >
              View All →
            </a>
          )}
        </div>

        {/* Scrollable Row */}
        <div className="relative group">
          {/* Left Arrow */}
          {canScrollLeft && (
            <button
              onClick={() => scroll("left")}
              className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-gray-900/90 backdrop-blur-sm border border-gray-700 flex items-center justify-center text-white shadow-xl opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-800"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          {/* Right Arrow */}
          {canScrollRight && (
            <button
              onClick={() => scroll("right")}
              className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-gray-900/90 backdrop-blur-sm border border-gray-700 flex items-center justify-center text-white shadow-xl opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-800"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}

          {/* Movies container */}
          <div
            ref={scrollRef}
            onScroll={checkScroll}
            className="flex gap-4 md:gap-5 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {movies.map((movie) => (
              <div
                key={movie.id}
                className={
                  variant === "compact"
                    ? "flex-shrink-0 w-[140px]"
                    : "flex-shrink-0 w-[160px] md:w-[180px] lg:w-[200px]"
                }
              >
                <MovieCard
                  id={movie.id}
                  title={movie.title}
                  slug={movie.slug}
                  posterPath={movie.posterPath}
                  releaseYear={movie.releaseYear}
                  tmdbRating={movie.tmdbRating}
                  genres={movie.genres}
                  isTrending={movie.isTrending}
                  variant={variant === "compact" ? "compact" : "default"}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
