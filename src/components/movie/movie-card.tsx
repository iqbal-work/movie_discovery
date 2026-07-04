// MovieCard component - displays movie poster with metadata
// Used across homepage, browse pages, search results, etc.

import Link from "next/link";
import Image from "next/image";
import { Star, Play, Heart, Calendar } from "lucide-react";
import { cn, formatNumber, getTmdbImage } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface MovieCardProps {
  id: string;
  title: string;
  slug: string;
  posterPath?: string | null;
  releaseDate?: string | Date | null;
  releaseYear?: number | null;
  tmdbRating?: number | null;
  genres?: { genre: { name: string; slug: string } }[];
  isTrending?: boolean;
  variant?: "default" | "horizontal" | "compact" | "wide";
  priority?: boolean;
  className?: string;
}

export function MovieCard({
  id,
  title,
  slug,
  posterPath,
  releaseYear,
  tmdbRating,
  genres,
  isTrending,
  variant = "default",
  priority = false,
  className,
}: MovieCardProps) {
  const imageUrl = getTmdbImage(posterPath, "w342");

  if (variant === "horizontal") {
    return (
      <Link
        href={`/movie/${id}`}
        className={cn(
          "flex gap-4 p-3 rounded-xl hover:bg-white/5 transition-all group",
          className
        )}
      >
        <div className="relative w-24 h-36 flex-shrink-0 rounded-lg overflow-hidden bg-gray-800">
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="96px"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            priority={priority}
          />
        </div>
        <div className="flex flex-col justify-center min-w-0 py-1">
          <h3 className="font-semibold text-white text-sm truncate group-hover:text-primary-400 transition-colors">
            {title}
          </h3>
          {releaseYear && (
            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
              <Calendar className="h-3 w-3" /> {releaseYear}
            </p>
          )}
          {tmdbRating && tmdbRating > 0 && (
            <div className="flex items-center gap-1 mt-2">
              <Star className="h-3.5 w-3.5 text-yellow-400 fill-current" />
              <span className="text-xs text-yellow-400 font-medium">{tmdbRating.toFixed(1)}</span>
            </div>
          )}
          {genres && genres.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {genres.slice(0, 2).map((g) => (
                <span key={g.genre.slug} className="text-[10px] text-gray-400 bg-gray-800 px-1.5 py-0.5 rounded">
                  {g.genre.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link
        href={`/movie/${id}`}
        className="group flex-shrink-0 w-[140px]"
      >
        <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-800">
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="140px"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            priority={priority}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <h3 className="mt-2 text-sm font-medium text-white truncate group-hover:text-primary-400 transition-colors">
          {title}
        </h3>
        {tmdbRating && tmdbRating > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Star className="h-3 w-3 text-yellow-400 fill-current" />
            <span className="text-xs text-gray-400">{tmdbRating.toFixed(1)}</span>
          </div>
        )}
      </Link>
    );
  }

  return (
    <Link href={`/movie/${id}`} className={cn("group block", className)}>
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-gray-800 shadow-lg">
        {/* Poster Image */}
        <Image
          src={imageUrl}
          alt={title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          priority={priority}
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Trending badge */}
        {isTrending && (
          <div className="absolute top-2 left-2">
            <Badge variant="danger" className="text-[10px] px-2 py-0.5">
              🔥 Trending
            </Badge>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
          <div className="w-12 h-12 rounded-full bg-primary-600/90 backdrop-blur-sm flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="h-5 w-5 text-white ml-0.5" fill="white" />
          </div>
        </div>

        {/* Rating badge */}
        {tmdbRating && tmdbRating > 0 && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-lg">
            <Star className="h-3.5 w-3.5 text-yellow-400 fill-current" />
            <span className="text-xs text-white font-semibold">{tmdbRating.toFixed(1)}</span>
          </div>
        )}

        {/* Bottom info */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="font-semibold text-white text-sm md:text-base leading-tight line-clamp-2 group-hover:text-primary-300 transition-colors">
            {title}
          </h3>
          <div className="flex items-center gap-2 mt-1.5">
            {releaseYear && (
              <span className="text-xs text-gray-300">{releaseYear}</span>
            )}
            {genres && genres.length > 0 && (
              <span className="text-xs text-gray-400">• {genres[0].genre.name}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

/** Person card for actor/director lists */
export function PersonCard({
  id,
  name,
  profilePath,
  knownFor,
  className,
}: {
  id: string;
  name: string;
  profilePath?: string | null;
  knownFor?: string | null;
  className?: string;
}) {
  const imageUrl = profilePath
    ? getTmdbImage(profilePath, "w185")
    : "/images/person-placeholder.svg";

  return (
    <Link href={`/person/${id}`} className={cn("group block", className)}>
      <div className="relative aspect-square rounded-full overflow-hidden bg-gray-800 shadow-lg ring-2 ring-transparent group-hover:ring-primary-500 transition-all duration-300">
        <Image
          src={imageUrl}
          alt={name}
          fill
          sizes="(max-width: 640px) 33vw, (max-width: 1024px) 20vw, 15vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      <h3 className="mt-3 text-sm font-medium text-white text-center truncate group-hover:text-primary-400 transition-colors">
        {name}
      </h3>
      {knownFor && (
        <p className="text-xs text-gray-400 text-center truncate mt-1">{knownFor}</p>
      )}
    </Link>
  );
}
