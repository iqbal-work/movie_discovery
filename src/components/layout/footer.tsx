// Footer component with links and information

import Link from "next/link";
import { CodeXml, Film, Heart, Mail, MessageCircle } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

const footerLinks = {
  browse: [
    { label: "Trending Movies", href: "/browse?sort=trending" },
    { label: "Top Rated", href: "/browse?sort=rating.desc" },
    { label: "New Releases", href: "/browse?sort=release_date.desc" },
    { label: "Upcoming", href: "/browse?sort=release_date.asc" },
    { label: "Most Popular", href: "/browse?sort=popularity.desc" },
  ],
  genres: [
    { label: "Action", href: "/movies/genre/action" },
    { label: "Comedy", href: "/movies/genre/comedy" },
    { label: "Drama", href: "/movies/genre/drama" },
    { label: "Horror", href: "/movies/genre/horror" },
    { label: "Sci-Fi", href: "/movies/genre/sci-fi" },
  ],
  countries: [
    { label: "Hollywood", href: "/movies/country/united-states" },
    { label: "Bollywood", href: "/movies/country/india" },
    { label: "Korean", href: "/movies/country/south-korea" },
    { label: "Japanese", href: "/movies/country/japan" },
    { label: "British", href: "/movies/country/united-kingdom" },
  ],
  languages: [
    { label: "English", href: "/movies/language/english" },
    { label: "Hindi", href: "/movies/language/hindi" },
    { label: "Korean", href: "/movies/language/korean" },
    { label: "Japanese", href: "/movies/language/japanese" },
    { label: "Spanish", href: "/movies/language/spanish" },
  ],
  collections: [
    { label: "Marvel", href: "/collection/marvel" },
    { label: "DC Universe", href: "/collection/dc" },
    { label: "Star Wars", href: "/collection/star-wars" },
    { label: "Harry Potter", href: "/collection/harry-potter" },
    { label: "Pixar", href: "/collection/pixar" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-gray-950 border-t border-gray-800/50">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1 mb-4 lg:mb-0">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="bg-primary-600 rounded-lg p-1.5">
                <Film className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">{APP_NAME}</span>
            </Link>
            <p className="text-sm text-gray-400 mb-4 max-w-xs">
              Discover movies and TV shows from around the world. Find where to stream, rate, and review your favorites.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="text-gray-400 hover:text-white transition-colors" aria-label="Twitter">
                <MessageCircle className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors" aria-label="GitHub">
                <CodeXml className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors" aria-label="Email">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Browse */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Browse</h3>
            <ul className="space-y-2">
              {footerLinks.browse.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Genres */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Genres</h3>
            <ul className="space-y-2">
              {footerLinks.genres.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Countries */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Countries</h3>
            <ul className="space-y-2">
              {footerLinks.countries.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Languages */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Languages</h3>
            <ul className="space-y-2">
              {footerLinks.languages.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Collections */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Collections</h3>
            <ul className="space-y-2">
              {footerLinks.collections.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-800/50">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link href="#" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                Privacy Policy
              </Link>
              <Link href="#" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                Terms of Service
              </Link>
              <Link href="#" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                DMCA
              </Link>
            </div>
            <p className="text-sm text-gray-500 flex items-center gap-1">
              Made with <Heart className="h-3.5 w-3.5 text-red-500 fill-current" /> for movie lovers
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
