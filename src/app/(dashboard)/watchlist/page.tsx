// Watchlist page - user's saved movies to watch

import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { MovieCard } from "@/components/movie/movie-card";
import { Bookmark } from "lucide-react";

export const metadata: Metadata = { title: "My Watchlist" };

export default async function WatchlistPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");

  const watchlist = await prisma.watchlistItem.findMany({
    where: { userId: session.user.id },
    include: {
      movie: { include: { genres: { include: { genre: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-[1400px] mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-primary-500/20 p-2 rounded-lg">
          <Bookmark className="h-6 w-6 text-primary-400" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">My Watchlist</h1>
          <p className="text-gray-400 text-sm mt-1">{watchlist.length} movies</p>
        </div>
      </div>

      {watchlist.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
          {watchlist.map((item) => (
            <MovieCard
              key={item.movie.id}
              id={item.movie.id}
              title={item.movie.title}
              slug={item.movie.slug}
              posterPath={item.movie.posterPath}
              releaseYear={item.movie.releaseYear}
              tmdbRating={item.movie.tmdbRating}
              genres={item.movie.genres}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Bookmark className="h-16 w-16 text-gray-600 mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">Your watchlist is empty</h3>
          <p className="text-gray-500 mb-6">Add movies you want to watch later.</p>
          <a href="/browse" className="text-primary-400 hover:text-primary-300 font-medium">
            Browse Movies →
          </a>
        </div>
      )}
    </div>
  );
}
