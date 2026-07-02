// Admin Movies management page

import { Metadata } from "next";
import prisma from "@/lib/prisma";
import { AdminMovieTable } from "@/components/admin/movie-table";
import { getTmdbImage, formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Manage Movies - Admin" };

export default async function AdminMoviesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const { page: pageParam, q } = await searchParams;
  const page = parseInt(pageParam || "1");
  const pageSize = 25;

  const where = q
    ? { title: { contains: q, mode: "insensitive" as const } }
    : {};

  const [movies, total] = await Promise.all([
    prisma.movie.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { genres: { include: { genre: true } } },
    }),
    prisma.movie.count({ where }),
  ]);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Movies</h1>
          <p className="text-gray-400 text-sm mt-1">{formatNumber(total)} movies in database</p>
        </div>
        <a
          href="/admin/movies/new"
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          + Add Movie
        </a>
      </div>

      <AdminMovieTable movies={movies} page={page} totalPages={Math.ceil(total / pageSize)} />
    </div>
  );
}
