// Hero banner slider for the homepage
// Shows featured/trending movies with auto-rotation

"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play, Star, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { cn, formatCurrency, formatRuntime } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface HeroSlide {
  id: string;
  title: string;
  slug: string;
  overview: string;
  backdropPath?: string | null;
  tmdbRating?: number | null;
  releaseYear?: number | null;
  genres?: { genre: { name: string; slug: string } }[];
  runtime?: number | null;
}

interface HeroSliderProps {
  slides: HeroSlide[];
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      setCurrent((index + slides.length) % slides.length);
      setTimeout(() => setIsTransitioning(false), 500);
    },
    [slides.length, isTransitioning]
  );

  // Auto-rotate every 8 seconds
  useEffect(() => {
    const timer = setInterval(() => goTo(current + 1), 8000);
    return () => clearInterval(timer);
  }, [current, goTo]);

  if (!slides || slides.length === 0) {
    return (
      <div className="relative h-[70vh] md:h-[80vh] bg-gray-900">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-gray-500">
            <Film className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No featured movies available</p>
          </div>
        </div>
      </div>
    );
  }

  const slide = slides[current];

  return (
    <div className="relative h-[70vh] md:h-[80vh] overflow-hidden">
      {/* Background Images */}
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-1000",
            i === current ? "opacity-100" : "opacity-0"
          )}
        >
          <Image
            src={
              s.backdropPath
                ? `https://image.tmdb.org/t/p/original${s.backdropPath}`
                : "/images/placeholder-backdrop.svg"
            }
            alt={s.title}
            fill
            sizes="100vw"
            className="object-cover"
            priority={i === 0}
          />
        </div>
      ))}

      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/50 to-gray-950/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-gray-950/80 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative h-full flex items-end pb-20 md:pb-24">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 w-full">
          <div
            className={cn(
              "max-w-2xl transition-all duration-500",
              isTransitioning
                ? "opacity-0 translate-y-4"
                : "opacity-100 translate-y-0"
            )}
          >
            {/* Genre tags */}
            {slide.genres && slide.genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {slide.genres.map((g) => (
                  <Link
                    key={g.genre.slug}
                    href={`/movies/genre/${g.genre.slug}`}
                    className="px-3 py-1 text-xs font-medium rounded-full bg-white/10 backdrop-blur-sm text-white border border-white/20 hover:bg-white/20 transition-colors"
                  >
                    {g.genre.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Title */}
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              {slide.title}
            </h1>

            {/* Meta */}
            <div className="flex items-center gap-3 mb-4 text-sm text-gray-300">
              {slide.tmdbRating && slide.tmdbRating > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="text-yellow-400 font-semibold">{slide.tmdbRating.toFixed(1)}</span>
                </div>
              )}
              {slide.releaseYear && <span>{slide.releaseYear}</span>}
              {slide.runtime && <span>{formatRuntime(slide.runtime)}</span>}
            </div>

            {/* Overview */}
            <p className="text-sm md:text-base text-gray-300 line-clamp-3 mb-6 leading-relaxed">
              {slide.overview}
            </p>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <Link href={`/movie/${slide.id}`}>
                <Button size="xl" className="gap-2">
                  <Info className="h-5 w-5" />
                  More Info
                </Button>
              </Link>
              {slide.backdropPath && (
                <Button variant="glass" size="xl" className="gap-2">
                  <Play className="h-5 w-5" fill="white" />
                  Watch Trailer
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={() => goTo(current - 1)}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 transition-colors"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={() => goTo(current + 1)}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 transition-colors"
        aria-label="Next slide"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={cn(
              "h-1 rounded-full transition-all duration-300",
              i === current
                ? "w-8 bg-primary-500"
                : "w-2 bg-white/30 hover:bg-white/50"
            )}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

// Need to import Film for fallback
import { Film } from "lucide-react";
