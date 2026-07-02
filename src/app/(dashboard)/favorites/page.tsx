// Favorites page - user's favorited movies

import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { MovieCard } from "@/components/movie/movie-card";
import { Heart } from "lucide-react";

export const metadata: Metadata = { title: "My Favorites" };

export default async function FavoritesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");

  const favorites = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    include: {
      movie: { include: { genres: { include: { genre: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-[1400px] mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-red-500/20 p-2 rounded-lg">
          <Heart className="h-6 w-6 text-red-400" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">My Favorites</h1>
          <p className="text-gray-400 text-sm mt-1">{favorites.length} movies</p>
        </div>
      </div>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
          {favorites.map((fav) => (
            <MovieCard
              key={fav.movie.id}
              id={fav.movie.id}
              title={fav.movie.title}
              slug={fav.movie.slug}
              posterPath={fav.movie.posterPath}
              releaseYear={fav.movie.releaseYear}
              tmdbRating={fav.movie.tmdbRating}
              genres={fav.movie.genres}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Heart className="h-16 w-16 text-gray-600 mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">No favorites yet</h3>
          <p className="text-gray-500 mb-6">Start adding movies to your favorites by clicking the heart icon.</p>
          <a href="/browse" className="text-primary-400 hover:text-primary-300 font-medium">
            Browse Movies →
          </a>
        </div>
      )}
    </div>
  );
}
