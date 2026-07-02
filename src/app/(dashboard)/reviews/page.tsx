// Reviews page - user's written reviews

import { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { formatDate, getTmdbImage } from "@/lib/utils";
import { Star } from "lucide-react";
import Image from "next/image";

export const metadata: Metadata = { title: "My Reviews" };

export default async function ReviewsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/login");

  const reviews = await prisma.review.findMany({
    where: { userId: session.user.id },
    include: { movie: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-yellow-500/20 p-2 rounded-lg">
          <Star className="h-6 w-6 text-yellow-400" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">My Reviews</h1>
          <p className="text-gray-400 text-sm mt-1">{reviews.length} reviews</p>
        </div>
      </div>

      {reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex gap-4">
              <Link href={`/movie/${review.movie.id}`} className="flex-shrink-0">
                    <Image
                      src={getTmdbImage(review.movie.posterPath, "w185")}
                      alt={review.movie.title}
                      width={80}
                      height={120}
                      className="w-20 h-28 rounded-lg object-cover"
                    />
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/movie/${review.movie.id}`}>
                  <h3 className="font-semibold text-white hover:text-primary-400 transition-colors">
                    {review.movie.title}
                  </h3>
                </Link>
                {review.title && <p className="text-sm text-gray-300 mt-1 font-medium">{review.title}</p>}
                <p className="text-sm text-gray-400 mt-2 line-clamp-3">{review.content}</p>
                <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
                  <span>{formatDate(review.createdAt)}</span>
                  {review.spoiler && <span className="text-orange-400">⚠ Contains spoilers</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Star className="h-16 w-16 text-gray-600 mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">No reviews yet</h3>
          <p className="text-gray-500 mb-6">Share your thoughts on movies you&apos;ve watched.</p>
          <a href="/browse" className="text-primary-400 hover:text-primary-300 font-medium">
            Browse Movies →
          </a>
        </div>
      )}
    </div>
  );
}
