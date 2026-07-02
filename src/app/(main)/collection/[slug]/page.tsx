// Collection detail page - /collection/[slug]

import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { getTmdbImage } from "@/lib/utils";
import { COLLECTIONS } from "@/lib/constants";
import { MovieCard } from "@/components/movie/movie-card";
import { Pagination } from "@/components/ui/pagination";

export async function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const collection = COLLECTIONS.find((c) => c.slug === slug);
  if (!collection) return {};
  return {
    title: `${collection.name} Collection - All Movies in Order`,
    description: `Browse the complete ${collection.name} collection. Watch all movies in order with ratings, streaming info, and more.`,
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const collectionInfo = COLLECTIONS.find((c) => c.slug === slug);

  const page = parseInt(pageParam || "1");
  const pageSize = 24;

  const collection = await prisma.collection.findFirst({
    where: { slug },
    include: {
      movies: {
        orderBy: { order: "asc" },
        include: {
          movie: {
            include: { genres: { include: { genre: true } } },
          },
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
      },
    },
  });

  if (!collection) {
    // Show placeholder if collection not in DB yet
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <h1 className="text-2xl font-bold text-white mb-2">
          {collectionInfo?.name || "Collection"} Coming Soon
        </h1>
        <p className="text-gray-400 text-center">
          This collection is being curated. Check back soon!
        </p>
      </div>
    );
  }

  const movies = collection.movies.map((cm) => cm.movie);
  const totalPages = Math.ceil(collection.movieCount / pageSize);

  return (
    <div className="min-h-screen">
      {/* Collection Banner */}
      {collection.backdropPath && (
        <div className="relative h-[300px] md:h-[400px]">
          <Image
            src={getTmdbImage(collection.backdropPath, "original")}
            alt={collection.name}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-gray-950/30" />
        </div>
      )}

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 -mt-20 relative z-10 pb-16">
        <nav className="mb-6 text-sm text-gray-400">
          <a href="/" className="hover:text-white">Home</a>
          <span className="mx-2">›</span>
          <span className="text-white">Collections</span>
          <span className="mx-2">›</span>
          <span className="text-primary-400">{collection.name}</span>
        </nav>

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
            {collection.name}
          </h1>
          {collection.description && (
            <p className="text-gray-300 max-w-3xl leading-relaxed">
              {collection.description}
            </p>
          )}
          <p className="text-gray-400 text-sm mt-3">
            {collection.movieCount} movies in this collection
          </p>
        </div>

        {/* Movies Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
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
              baseUrl={`/collection/${slug}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
