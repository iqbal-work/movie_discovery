// Genre browsing grid for the homepage

import Link from "next/link";
import { GENRES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const genreEmojis: Record<string, string> = {
  action: "💥",
  adventure: "🗺️",
  animation: "🎨",
  anime: "🎌",
  biography: "📖",
  comedy: "😂",
  crime: "🔫",
  documentary: "🎬",
  drama: "🎭",
  family: "👨‍👩‍👧‍👦",
  fantasy: "🧙",
  history: "🏛️",
  horror: "👻",
  music: "🎵",
  musical: "🎤",
  mystery: "🔍",
  romance: "❤️",
  "sci-fi": "🚀",
  sport: "⚽",
  thriller: "🔪",
  war: "⚔️",
  western: "🤠",
};

const genreColors: Record<string, string> = {
  action: "from-red-600 to-orange-600",
  adventure: "from-emerald-600 to-teal-600",
  animation: "from-pink-500 to-purple-600",
  anime: "from-violet-600 to-indigo-600",
  biography: "from-amber-600 to-yellow-600",
  comedy: "from-green-500 to-emerald-600",
  crime: "from-gray-700 to-gray-900",
  documentary: "from-blue-600 to-cyan-600",
  drama: "from-purple-600 to-pink-600",
  family: "from-sky-500 to-blue-600",
  fantasy: "from-indigo-600 to-purple-700",
  history: "from-amber-700 to-orange-700",
  horror: "from-gray-900 to-red-900",
  music: "from-pink-500 to-rose-600",
  musical: "from-fuchsia-500 to-pink-600",
  mystery: "from-slate-700 to-gray-800",
  romance: "from-rose-500 to-pink-600",
  "sci-fi": "from-blue-700 to-purple-700",
  sport: "from-green-600 to-teal-600",
  thriller: "from-red-700 to-gray-900",
  war: "from-stone-700 to-stone-900",
  western: "from-amber-600 to-stone-700",
};

export function GenreGrid() {
  return (
    <section className="py-8">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6">
        <h2 className="text-xl md:text-2xl font-bold text-white mb-6">Browse by Genre</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {GENRES.map((genre) => (
            <Link
              key={genre.slug}
              href={`/movies/genre/${genre.slug}`}
              className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
            >
              <div
                className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-80 group-hover:opacity-100 transition-opacity",
                  genreColors[genre.slug] || "from-gray-600 to-gray-800"
                )}
              />
              <div className="relative z-10">
                <span className="text-2xl mb-2 block">{genreEmojis[genre.slug] || "🎬"}</span>
                <h3 className="font-semibold text-sm">{genre.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
