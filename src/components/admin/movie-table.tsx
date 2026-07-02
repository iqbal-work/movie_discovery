// Admin movie table with search and pagination

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Search, Star, Eye, Trash2, Edit, Plus } from "lucide-react";
import { getTmdbImage, formatNumber } from "@/lib/utils";
import { Pagination } from "@/components/ui/pagination";

interface Movie {
  id: string;
  title: string;
  slug: string;
  posterPath: string | null;
  releaseYear: number | null;
  tmdbRating: number | null;
  viewCount: number;
  isFeatured: boolean;
  isTrending: boolean;
  genres: { genre: { name: string } }[];
}

export function AdminMovieTable({
  movies,
  page,
  totalPages,
}: {
  movies: Movie[];
  page: number;
  totalPages: number;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(() => {
      router.push(`/admin/movies?q=${encodeURIComponent(search)}&page=1`);
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this movie?")) return;
    try {
      const res = await fetch(`/api/admin/movies/${id}`, { method: "DELETE" });
      if (res.ok) router.refresh();
    } catch {
      // error
    }
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <form onSubmit={handleSearch} className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search movies..."
          className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
        />
      </form>

      {/* Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Movie</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider hidden md:table-cell">Year</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider hidden lg:table-cell">Genres</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Rating</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider hidden md:table-cell">Views</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {movies.map((movie) => (
                <tr key={movie.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-14 rounded overflow-hidden bg-gray-700 flex-shrink-0">
                        {movie.posterPath && (
                          <Image
                            src={getTmdbImage(movie.posterPath, "w92")}
                            alt={movie.title}
                            width={40}
                            height={56}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link href={`/movie/${movie.id}`} className="text-sm text-white hover:text-primary-400 font-medium truncate block">
                          {movie.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-0.5">
                          {movie.isFeatured && <span className="text-[10px] text-primary-400">Featured</span>}
                          {movie.isTrending && <span className="text-[10px] text-orange-400">Trending</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-300 hidden md:table-cell">{movie.releaseYear || "—"}</td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {movie.genres.slice(0, 2).map((g, i) => (
                        <span key={i} className="text-[10px] text-gray-400 bg-gray-800 px-1.5 py-0.5 rounded">{g.genre.name}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-yellow-400">
                    {movie.tmdbRating ? movie.tmdbRating.toFixed(1) : "—"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-300 hidden md:table-cell">{formatNumber(movie.viewCount)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/movie/${movie.id}`} className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors" title="View">
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors" title="Edit">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(movie.id)}
                        className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {movies.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-gray-400">No movies found</p>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <Pagination currentPage={page} totalPages={totalPages} baseUrl="/admin/movies" />
      )}
    </div>
  );
}
