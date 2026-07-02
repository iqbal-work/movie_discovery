// Browse by Genre page - /movies/genre/[slug]

import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { getPaginatedMovies, buildOrderByClause } from "@/lib/api-utils";
import { GENRES, SORT_OPTIONS, DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { capitalize } from "@/lib/utils";
import { MovieCard } from "@/components/movie/movie-card";
import { Pagination } from "@/components/ui/pagination";
import { BrowsePageClient } from "@/components/search/browse-page-client";

export async function generateStaticParams() {
  return GENRES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const genre = GENRES.find((g) => g.slug === slug);
  if (!genre) return {};
  return {
    title: `${genre.name} Movies - Browse All ${genre.name} Films`,
    description: `Discover the best ${genre.name} movies. Browse our complete collection of ${genre.name.toLowerCase()} films, ranked by rating and popularity.`,
    openGraph: {
      title: `${genre.name} Movies | MovieHub`,
      description: `Browse the best ${genre.name} movies on MovieHub.`,
    },
  };
}

export default async function GenrePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam, sort: sortParam } = await searchParams;
  const genre = GENRES.find((g) => g.slug === slug);

  if (!genre) notFound();

  const page = parseInt(pageParam || "1");
  const sort = sortParam || "popularity.desc";

  const genreRecord = await prisma.genre.findFirst({
    where: { slug },
  });

  const result = await getPaginatedMovies(
    page,
    DEFAULT_PAGE_SIZE,
    genreRecord ? { genres: { some: { genreId: genreRecord.id } } } : {},
    buildOrderByClause(sort)
  );

  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-gray-400">
          <a href="/" className="hover:text-white transition-colors">Home</a>
          <span className="mx-2">›</span>
          <a href="/browse" className="hover:text-white transition-colors">Movies</a>
          <span className="mx-2">›</span>
          <span className="text-white">Genres</span>
          <span className="mx-2">›</span>
          <span className="text-primary-400">{genre.name}</span>
        </nav>

        <BrowsePageClient
          title={`${genre.name} Movies`}
          description={`Browse our collection of ${genre.name.toLowerCase()} movies`}
          movies={result.items}
          total={result.total}
          page={page}
          totalPages={result.totalPages}
          baseUrl={`/movies/genre/${slug}?sort=${sort}`}
        />
      </div>
    </div>
  );
}
