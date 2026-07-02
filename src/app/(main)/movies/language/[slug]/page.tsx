// Browse by Language page - /movies/language/[slug]

import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { getPaginatedMovies, buildOrderByClause } from "@/lib/api-utils";
import { LANGUAGES, DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { BrowsePageClient } from "@/components/search/browse-page-client";

export async function generateStaticParams() {
  return LANGUAGES.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lang = LANGUAGES.find((l) => l.slug === slug);
  if (!lang) return {};
  return {
    title: `${lang.name} Movies - Browse ${lang.name} Language Films`,
    description: `Discover the best ${lang.name} language movies. Browse our complete collection of ${lang.name} films with ratings.`,
  };
}

export default async function LanguagePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam, sort: sortParam } = await searchParams;
  const lang = LANGUAGES.find((l) => l.slug === slug);

  if (!lang) notFound();

  const page = parseInt(pageParam || "1");
  const sort = sortParam || "popularity.desc";

  const langRecord = await prisma.language.findFirst({ where: { slug } });

  const result = await getPaginatedMovies(
    page,
    DEFAULT_PAGE_SIZE,
    langRecord ? { languages: { some: { languageId: langRecord.id } } } : {},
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
          <span className="text-white">Languages</span>
          <span className="mx-2">›</span>
          <span className="text-primary-400">{lang.name}</span>
        </nav>

        <BrowsePageClient
          title={`${lang.name} Movies`}
          description={`Browse our collection of ${lang.name.toLowerCase()} language movies`}
          movies={result.items}
          total={result.total}
          page={page}
          totalPages={result.totalPages}
          baseUrl={`/movies/language/${slug}?sort=${sort}`}
        />
      </div>
    </div>
  );
}
