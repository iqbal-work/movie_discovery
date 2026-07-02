// Actors index page - /actors

import { Metadata } from "next";
import prisma from "@/lib/prisma";
import { PersonCard } from "@/components/movie/movie-card";
import { Pagination } from "@/components/ui/pagination";

export const metadata: Metadata = {
  title: "Popular Actors & Movie Stars - Browse Actors",
  description: "Browse popular actors and movie stars. Discover their filmography, biography, and more.",
};

export default async function ActorsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = parseInt(pageParam || "1");
  const pageSize = 48;

  const [people, total] = await Promise.all([
    prisma.person.findMany({
      where: {
        castCredits: { some: {} },
        profilePath: { not: null },
      },
      orderBy: { popularity: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.person.count({
      where: {
        castCredits: { some: {} },
        profilePath: { not: null },
      },
    }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="min-h-screen pt-8 pb-16">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <nav className="mb-6 text-sm text-gray-400">
          <a href="/" className="hover:text-white">Home</a>
          <span className="mx-2">›</span>
          <span className="text-white">Actors</span>
        </nav>

        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Popular Actors
          </h1>
          <p className="text-gray-400 mt-2 text-sm">
            {total.toLocaleString()} actors in our database
          </p>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-12 gap-4 md:gap-5">
          {people.map((person) => (
            <PersonCard
              key={person.id}
              id={person.id}
              name={person.name}
              profilePath={person.profilePath}
              knownFor={person.knownFor || undefined}
            />
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-12">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              baseUrl="/actors"
            />
          </div>
        )}
      </div>
    </div>
  );
}
