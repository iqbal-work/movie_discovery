// Browse by Country page - /movies/country/[slug]

import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { getPaginatedMovies, buildOrderByClause } from "@/lib/api-utils";
import { COUNTRIES, DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { MovieCard } from "@/components/movie/movie-card";
import { Pagination } from "@/components/ui/pagination";
import { BrowsePageClient } from "@/components/search/browse-page-client";

export async function generateStaticParams() {
  return COUNTRIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const country = COUNTRIES.find((c) => c.slug === slug);
  if (!country) return {};
  return {
    title: `${country.name} Movies - Browse Films from ${country.name}`,
    description: `Discover the best movies from ${country.name}. Browse our complete collection of ${country.name} films with ratings and streaming info.`,
  };
}

export default async function CountryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam, sort: sortParam } = await searchParams;
  const country = COUNTRIES.find((c) => c.slug === slug);

  if (!country) notFound();

  const page = parseInt(pageParam || "1");
  const sort = sortParam || "popularity.desc";

  const countryRecord = await prisma.country.findFirst({
    where: { slug },
  });

  const result = await getPaginatedMovies(
    page,
    DEFAULT_PAGE_SIZE,
    countryRecord ? { countries: { some: { countryId: countryRecord.id } } } : {},
    buildOrderByClause(sort)
  );

  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <nav className="mb-6 text-sm text-gray-400">
          <a href="/" className="hover:text-white transition-colors">Home</a>
          <span className="mx-2">›</span>
          <a href="/browse" className="hover:text-white transition-colors">Movies</a>
          <span className="mx-2">›</span>
          <span className="text-white">Countries</span>
          <span className="mx-2">›</span>
          <span className="text-primary-400">{country.name}</span>
        </nav>

        <BrowsePageClient
          title={`${country.name} Movies`}
          description={`Browse our collection of movies from ${country.name}`}
          movies={result.items}
          total={result.total}
          page={page}
          totalPages={result.totalPages}
          baseUrl={`/movies/country/${slug}?sort=${sort}`}
        />
      </div>
    </div>
  );
}
