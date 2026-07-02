// Pagination component for list pages

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  baseUrl,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const getPageUrl = (page: number) => {
    const separator = baseUrl.includes("?") ? "&" : "?";
    return `${baseUrl}${separator}page=${page}`;
  };

  const getVisiblePages = () => {
    const pages: (number | "...")[] = [];
    const delta = 2;

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > delta + 2) pages.push("...");

      const start = Math.max(2, currentPage - delta);
      const end = Math.min(totalPages - 1, currentPage + delta);
      for (let i = start; i <= end; i++) pages.push(i);

      if (currentPage < totalPages - delta - 1) pages.push("...");
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <nav className={cn("flex items-center justify-center gap-1", className)} aria-label="Pagination">
      <Link
        href={currentPage > 1 ? getPageUrl(currentPage - 1) : "#"}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
          currentPage <= 1
            ? "pointer-events-none opacity-50"
            : "hover:bg-gray-100 dark:hover:bg-gray-800"
        )}
        aria-disabled={currentPage <= 1}
      >
        <ChevronLeft className="h-5 w-5" />
      </Link>

      {getVisiblePages().map((page, i) =>
        page === "..." ? (
          <span key={`dots-${i}`} className="px-2 text-gray-400">
            ...
          </span>
        ) : (
          <Link
            key={page}
            href={getPageUrl(page)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition-colors",
              page === currentPage
                ? "bg-primary-600 text-white"
                : "hover:bg-gray-100 dark:hover:bg-gray-800"
            )}
          >
            {page}
          </Link>
        )
      )}

      <Link
        href={currentPage < totalPages ? getPageUrl(currentPage + 1) : "#"}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
          currentPage >= totalPages
            ? "pointer-events-none opacity-50"
            : "hover:bg-gray-100 dark:hover:bg-gray-800"
        )}
        aria-disabled={currentPage >= totalPages}
      >
        <ChevronRight className="h-5 w-5" />
      </Link>
    </nav>
  );
}
