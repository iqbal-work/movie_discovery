// Dashboard top navbar

import Link from "next/link";
import { Film } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export function DashboardNavbar({
  user,
}: {
  user?: { name?: string | null; email?: string | null; image?: string | null };
}) {
  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-gray-950/95 backdrop-blur-lg border-b border-gray-800 z-40">
      <div className="h-full px-4 md:px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-primary-600 rounded-lg p-1.5">
            <Film className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white">{APP_NAME}</span>
        </Link>
        <Link
          href="/"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          ← Back to Site
        </Link>
      </div>
    </nav>
  );
}
