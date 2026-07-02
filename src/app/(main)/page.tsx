// Homepage - Server component with all sections
// Fetches data from database and renders the full landing page

import { Suspense } from "react";
import { Metadata } from "next";
import prisma from "@/lib/prisma";
import { HeroSlider } from "@/components/homepage/hero-slider";
import { MovieRow } from "@/components/homepage/movie-row";
import { GenreGrid } from "@/components/homepage/genre-grid";
import { PersonCard } from "@/components/movie/movie-card";
import { HeroSkeleton, MovieRowSkeleton } from "@/components/ui/skeleton";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `${APP_NAME} - Discover Movies & TV Shows from Around the World`,
  description:
    "Browse trending movies, top-rated films, and discover where to stream. Explore by genre, country, language, and more.",
};

// Fetch all homepage data server-side
async function getHomepageData() {
  const [
    featured,
    trendingMovies,
    trendingTv,
    latestReleases,
    upcomingMovies,
    topRated,
    popularActors,
    popularDirectors,
    recentlyAdded,
  ] = await Promise.all([
    // Featured movies for hero slider (top 5)
    prisma.movie.findMany({
      where: { isFeatured: true, backdropPath: { not: null } },
      orderBy: { popularity: "desc" },
      take: 5,
      include: { genres: { include: { genre: true } } },
    }),
    // Trending movies
    prisma.movie.findMany({
      where: { isTrending: true },
      orderBy: { popularity: "desc" },
      take: 20,
      include: { genres: { include: { genre: true } } },
    }),
    // TV Shows (movies with seasons)
    prisma.movie.findMany({
      where: { seasons: { some: {} } },
      orderBy: { popularity: "desc" },
      take: 20,
      include: { genres: { include: { genre: true } }, seasons: { take: 1 } },
    }),
    // Latest releases
    prisma.movie.findMany({
      where: { releaseDate: { not: null } },
      orderBy: { releaseDate: "desc" },
      take: 20,
      include: { genres: { include: { genre: true } } },
    }),
    // Upcoming movies
    prisma.movie.findMany({
      where: { releaseDate: { gt: new Date() } },
      orderBy: { releaseDate: "asc" },
      take: 20,
      include: { genres: { include: { genre: true } } },
    }),
    // Top rated
    prisma.movie.findMany({
      where: { tmdbRating: { gt: 7 } },
      orderBy: { tmdbRating: "desc" },
      take: 20,
      include: { genres: { include: { genre: true } } },
    }),
    // Popular actors
    prisma.movieCast.findMany({
      take: 100,
      distinct: ["personId"],
      orderBy: { movie: { popularity: "desc" } },
      select: {
        person: { select: { id: true, name: true, profilePath: true, knownFor: true } },
      },
    }),
    // Popular directors (crew with job "Director")
    prisma.movieCrew.findMany({
      where: { job: "Director" },
      take: 100,
      distinct: ["personId"],
      orderBy: { movie: { popularity: "desc" } },
      select: {
        person: { select: { id: true, name: true, profilePath: true, knownFor: true } },
      },
    }),
    // Recently added
    prisma.movie.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { genres: { include: { genre: true } } },
    }),
  ]);

  // Deduplicate actors and directors
  const uniqueActors = [];
  const seenActorIds = new Set<string>();
  for (const item of popularActors) {
    if (item.person && !seenActorIds.has(item.person.id)) {
      uniqueActors.push(item.person);
      seenActorIds.add(item.person.id);
    }
    if (uniqueActors.length >= 15) break;
  }

  const uniqueDirectors = [];
  const seenDirectorIds = new Set<string>();
  for (const item of popularDirectors) {
    if (item.person && !seenDirectorIds.has(item.person.id)) {
      uniqueDirectors.push(item.person);
      seenDirectorIds.add(item.person.id);
    }
    if (uniqueDirectors.length >= 15) break;
  }

  return {
    featured: featured.map((m) => ({
      id: m.id,
      title: m.title,
      slug: m.slug,
      overview: m.overview,
      backdropPath: m.backdropPath,
      tmdbRating: m.tmdbRating,
      releaseYear: m.releaseYear,
      runtime: m.runtime,
      genres: m.genres,
    })),
    trendingMovies,
    trendingTv,
    latestReleases,
    upcomingMovies,
    topRated,
    popularActors: uniqueActors,
    popularDirectors: uniqueDirectors,
    recentlyAdded,
  };
}

// Loading fallback
function HomeLoading() {
  return (
    <div>
      <HeroSkeleton />
      <div className="py-8">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 space-y-8">
          <MovieRowSkeleton />
          <MovieRowSkeleton />
          <MovieRowSkeleton />
          <MovieRowSkeleton />
        </div>
      </div>
    </div>
  );
}

export default async function HomePage() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const data = await getHomepageData();

  return (
    <div className="min-h-screen">
      {/* Hero Slider */}
      {data.featured.length > 0 && <HeroSlider slides={data.featured} />}

      {/* Spacer if no hero */}
      {data.featured.length === 0 && <div className="h-8" />}

      <div className="space-y-2">
        {/* Trending Movies */}
        <MovieRow
          title="🔥 Trending Now"
          movies={data.trendingMovies}
          href="/browse?sort=trending"
        />

        {/* Popular TV Shows */}
        {data.trendingTv.length > 0 && (
          <MovieRow
            title="📺 Popular TV Shows"
            movies={data.trendingTv}
            href="/browse?type=tv"
          />
        )}

        {/* Latest Releases */}
        <MovieRow
          title="🆕 Latest Releases"
          movies={data.latestReleases}
          href="/browse?sort=release_date.desc"
        />

        {/* Upcoming Movies */}
        {data.upcomingMovies.length > 0 && (
          <MovieRow
            title="📅 Coming Soon"
            movies={data.upcomingMovies}
            href="/browse?sort=release_date.asc"
          />
        )}

        {/* Top Rated */}
        <MovieRow
          title="⭐ Top Rated"
          movies={data.topRated}
          href="/browse?sort=rating.desc"
        />

        {/* Recently Added */}
        <MovieRow
          title="✨ Recently Added"
          movies={data.recentlyAdded}
        />

        {/* Popular Actors */}
        {data.popularActors.length > 0 && (
          <section className="py-6">
            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl md:text-2xl font-bold text-white">
                  🎭 Popular Actors
                </h2>
                <a
                  href="/actors"
                  className="text-sm text-primary-400 hover:text-primary-300 font-medium"
                >
                  View All →
                </a>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8 gap-4 md:gap-6">
                {data.popularActors.map((person) => (
                  <PersonCard
                    key={person.id}
                    id={person.id}
                    name={person.name}
                    profilePath={person.profilePath}
                    knownFor={person.knownFor}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Popular Directors */}
        {data.popularDirectors.length > 0 && (
          <section className="py-6">
            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl md:text-2xl font-bold text-white">
                  🎬 Popular Directors
                </h2>
                <a
                  href="/directors"
                  className="text-sm text-primary-400 hover:text-primary-300 font-medium"
                >
                  View All →
                </a>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8 gap-4 md:gap-6">
                {data.popularDirectors.map((person) => (
                  <PersonCard
                    key={person.id}
                    id={person.id}
                    name={person.name}
                    profilePath={person.profilePath}
                    knownFor={person.knownFor}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Genre Grid */}
        <GenreGrid />
      </div>
    </div>
  );
}
