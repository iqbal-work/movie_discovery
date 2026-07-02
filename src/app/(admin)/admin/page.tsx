// Admin dashboard - overview with stats and charts

import { Metadata } from "next";
import prisma from "@/lib/prisma";
import { AdminStatCard } from "@/components/admin/stat-card";
import { TrendingUp, Film, Users, Star, Eye, DollarSign } from "lucide-react";
import { formatNumber, formatCurrency } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default async function AdminDashboard() {
  const [
    totalMovies,
    totalUsers,
    totalReviews,
    totalRatings,
    totalFavorites,
    totalWatchlist,
    recentMovies,
    topMovies,
    totalRevenue,
  ] = await Promise.all([
    prisma.movie.count(),
    prisma.user.count(),
    prisma.review.count(),
    prisma.rating.count(),
    prisma.favorite.count(),
    prisma.watchlistItem.count(),
    prisma.movie.count({ where: { createdAt: { gt: new Date(Date.now() - 7 * 86400000) } } }),
    prisma.movie.findMany({
      orderBy: { viewCount: "desc" },
      take: 5,
      select: { id: true, title: true, viewCount: true, tmdbRating: true, posterPath: true },
    }),
    prisma.movie.aggregate({ _sum: { revenue: true } }),
  ]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Welcome back! Here&apos;s what&apos;s happening.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <AdminStatCard label="Total Movies" value={formatNumber(totalMovies)} icon={Film} color="primary" />
        <AdminStatCard label="New This Week" value={formatNumber(recentMovies)} icon={TrendingUp} color="green" />
        <AdminStatCard label="Total Users" value={formatNumber(totalUsers)} icon={Users} color="blue" />
        <AdminStatCard label="Reviews" value={formatNumber(totalReviews)} icon={Star} color="yellow" />
        <AdminStatCard label="Total Views" value={formatNumber(totalFavorites + totalWatchlist)} icon={Eye} color="purple" />
        <AdminStatCard label="Box Office" value={totalRevenue._sum.revenue ? formatCurrency(Number(totalRevenue._sum.revenue)) : "N/A"} icon={DollarSign} color="red" />
      </div>

      {/* Top Movies Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-white">Top Viewed Movies</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Movie</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Views</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {topMovies.map((movie) => (
                <tr key={movie.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <a href={`/movie/${movie.id}`} className="text-sm text-white hover:text-primary-400 font-medium">
                      {movie.title}
                    </a>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-300">{formatNumber(movie.viewCount)}</td>
                  <td className="px-6 py-4 text-sm text-yellow-400">
                    {movie.tmdbRating ? movie.tmdbRating.toFixed(1) : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
