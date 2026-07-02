// Admin sidebar navigation

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Film,
  Tv,
  Users,
  Star,
  Tags,
  Globe,
  Languages,
  BarChart3,
  Download,
  Search as SearchIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/movies", label: "Movies", icon: Film },
  { href: "/admin/tv-shows", label: "TV Shows", icon: Tv },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/countries", label: "Countries", icon: Globe },
  { href: "/admin/languages", label: "Languages", icon: Languages },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/imports", label: "Imports", icon: Download },
  { href: "/admin/seo", label: "SEO", icon: SearchIcon },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:block w-60 flex-shrink-0 border-r border-gray-800 bg-gray-900/50 fixed left-0 top-16 bottom-0 overflow-y-auto">
      <nav className="p-4 space-y-1">
        <div className="px-3 py-2 mb-2">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Admin Panel
          </span>
        </div>
        {adminLinks.map((link) => {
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
