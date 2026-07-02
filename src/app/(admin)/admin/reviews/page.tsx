// Admin Reviews management page

import { Metadata } from "next";
import prisma from "@/lib/prisma";
import { formatDate, truncate } from "@/lib/utils";
import { Pagination } from "@/components/ui/pagination";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Manage Reviews - Admin" };

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = parseInt(pageParam || "1");
  const pageSize = 25;

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        user: { select: { id: true, name: true, email: true } },
        movie: { select: { id: true, title: true } },
      },
    }),
    prisma.review.count(),
  ]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Reviews</h1>
        <p className="text-gray-400 text-sm mt-1">{total} total reviews</p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="divide-y divide-gray-800">
          {reviews.map((review) => (
            <div key={review.id} className="p-5 hover:bg-gray-800/30 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <a href={`/movie/${review.movie.id}`} className="text-sm font-medium text-white hover:text-primary-400">
                      {review.movie.title}
                    </a>
                    {review.spoiler && <Badge variant="warning">Spoiler</Badge>}
                  </div>
                  <p className="text-xs text-gray-400 mb-2">
                    by {review.user.name || review.user.email} • {formatDate(review.createdAt)}
                  </p>
                  {review.title && <p className="text-sm font-medium text-gray-300">{review.title}</p>}
                  <p className="text-sm text-gray-400 mt-1">{truncate(review.content, 200)}</p>
                </div>
                <button
                  className="px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0"
                  onClick={async () => {
                    if (confirm("Delete this review?")) {
                      await fetch(`/api/admin/reviews/${review.id}`, { method: "DELETE" });
                      window.location.reload();
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {Math.ceil(total / pageSize) > 1 && (
        <div className="mt-6">
          <Pagination currentPage={page} totalPages={Math.ceil(total / pageSize)} baseUrl="/admin/reviews" />
        </div>
      )}
    </div>
  );
}
