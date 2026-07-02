// Profile page - user profile and settings

import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ProfileSettings } from "@/components/dashboard/profile-settings";

export const metadata: Metadata = {
  title: "My Profile",
};

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      bio: true,
      role: true,
      createdAt: true,
    },
  });

  if (!user) return null;

  const stats = await Promise.all([
    prisma.favorite.count({ where: { userId: user.id } }),
    prisma.watchlistItem.count({ where: { userId: user.id } }),
    prisma.review.count({ where: { userId: user.id } }),
    prisma.rating.count({ where: { userId: user.id } }),
  ]);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-bold text-white mb-8">
        My Profile
      </h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Favorites" value={stats[0]} />
        <StatCard label="Watchlist" value={stats[1]} />
        <StatCard label="Reviews" value={stats[2]} />
        <StatCard label="Ratings" value={stats[3]} />
      </div>

      {/* Profile Settings */}
      <ProfileSettings user={user} />
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <p className="text-2xl font-bold text-white">{value.toLocaleString()}</p>
      <p className="text-sm text-gray-400 mt-1">{label}</p>
    </div>
  );
}
