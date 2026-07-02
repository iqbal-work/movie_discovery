// Dashboard sidebar navigation

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  Heart,
  Bookmark,
  Star,
  Clock,
  Settings,
  ShieldCheck,
  Film,
} from "lucide-react";
import { cn } from "@/lib/utils";

const userLinks = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/favorites", label: "Favorites", icon: Heart },
  { href: "/watchlist", label: "Watchlist", icon: Bookmark },
  { href: "/reviews", label: "My Reviews", icon: Star },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:block w-60 flex-shrink-0 border-r border-gray-800 bg-gray-900/50 fixed left-0 top-16 bottom-0 overflow-y-auto">
      <nav className="p-4 space-y-1">
        {userLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary-600 text-white"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
