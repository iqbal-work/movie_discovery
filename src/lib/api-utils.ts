// API utility functions for data fetching and caching

import prisma from "@/lib/prisma";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "@/lib/constants";
import type { Prisma } from "@/generated/prisma/client";

/** Build where clause from filter params */
export function buildMovieWhereClause(filters: {
  genre?: string;
  country?: string;
  language?: string;
  yearFrom?: string;
  yearTo?: string;
  ratingFrom?: string;
  ratingTo?: string;
  runtimeFrom?: string;
  runtimeTo?: string;
  ageRating?: string;
  search?: string;
}): Prisma.MovieWhereInput {
  const where: Prisma.MovieWhereInput = {};

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: "insensitive" } },
      { originalTitle: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  if (filters.genre) {
    where.genres = {
      some: {
        genre: { slug: filters.genre },
      },
    };
  }

  if (filters.country) {
    where.countries = {
      some: {
        country: { slug: filters.country },
      },
    };
  }

  if (filters.language) {
    where.languages = {
      some: {
        language: { slug: filters.language },
      },
    };
  }

  if (filters.yearFrom || filters.yearTo) {
    where.releaseYear = {
      ...(filters.yearFrom ? { gte: parseInt(filters.yearFrom) } : {}),
      ...(filters.yearTo ? { lte: parseInt(filters.yearTo) } : {}),
    };
  }

  if (filters.ratingFrom || filters.ratingTo) {
    where.tmdbRating = {
      ...(filters.ratingFrom ? { gte: parseFloat(filters.ratingFrom) } : {}),
      ...(filters.ratingTo ? { lte: parseFloat(filters.ratingTo) } : {}),
    };
  }

  if (filters.runtimeFrom || filters.runtimeTo) {
    where.runtime = {
      ...(filters.runtimeFrom ? { gte: parseInt(filters.runtimeFrom) } : {}),
      ...(filters.runtimeTo ? { lte: parseInt(filters.runtimeTo) } : {}),
    };
  }

  if (filters.ageRating) {
    where.ageRating = filters.ageRating;
  }

  return where;
}

/** Build orderBy clause from sort param */
export function buildOrderByClause(
  sort: string
): Prisma.MovieOrderByWithRelationInput {
  switch (sort) {
    case "popularity.desc":
      return { popularity: "desc" };
    case "rating.desc":
      return { tmdbRating: "desc" };
    case "views.desc":
      return { viewCount: "desc" };
    case "votes.desc":
      return { tmdbVotes: "desc" };
    case "release_date.desc":
      return { releaseDate: "desc" };
    case "release_date.asc":
      return { releaseDate: "asc" };
    case "title.asc":
      return { title: "asc" };
    case "title.desc":
      return { title: "desc" };
    case "runtime.desc":
      return { runtime: "desc" };
    case "runtime.asc":
      return { runtime: "asc" };
    case "revenue.desc":
      return { revenue: "desc" };
    case "trending":
    default:
      return { popularity: "desc" };
  }
}

/** Common movie include for queries */
export const movieInclude = {
  genres: { include: { genre: true } },
  countries: { include: { country: true } },
  languages: { include: { language: true } },
  cast: {
    include: { person: true },
    orderBy: { order: "asc" },
    take: 20,
  },
  crew: {
    include: { person: true },
    take: 20,
  },
  streamingProviders: { include: { streamingProvider: true } },
  similarMovies: {
    include: { similarMovie: { include: { genres: { include: { genre: true } } } } },
    take: 12,
  },
  recommendations: {
    include: { recommendedMovie: { include: { genres: { include: { genre: true } } } } },
    take: 12,
  },
  seasons: {
    include: { episodes: { orderBy: { episodeNumber: "asc" } } },
    orderBy: { seasonNumber: "asc" },
  },
  images: {
    where: { type: "BACKDROP" },
    take: 10,
  },
} satisfies Prisma.MovieInclude;

/** Basic movie include for list views */
export const movieListInclude = {
  genres: { include: { genre: true } },
  countries: { include: { country: true } },
  languages: { include: { language: true } },
} satisfies Prisma.MovieInclude;

/** Get paginated movies */
export async function getPaginatedMovies(
  page: number = 1,
  pageSize: number = DEFAULT_PAGE_SIZE,
  where: Prisma.MovieWhereInput = {},
  orderBy: Prisma.MovieOrderByWithRelationInput = { popularity: "desc" }
) {
  const skip = (page - 1) * Math.min(pageSize, MAX_PAGE_SIZE);
  const take = Math.min(pageSize, MAX_PAGE_SIZE);

  const [movies, total] = await Promise.all([
    prisma.movie.findMany({
      where,
      orderBy,
      skip,
      take,
      include: movieListInclude,
    }),
    prisma.movie.count({ where }),
  ]);

  return {
    items: movies,
    total,
    page,
    totalPages: Math.ceil(total / take),
    hasMore: skip + take < total,
  };
}

/** Get movie by slug or ID */
export async function getMovieByIdOrSlug(idOrSlug: string) {
  return prisma.movie.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: movieInclude,
  });
}

/** Get person by slug or ID */
export async function getPersonByIdOrSlug(idOrSlug: string) {
  return prisma.person.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: {
      castCredits: {
        include: { movie: { include: movieListInclude } },
        orderBy: { movie: { releaseDate: "desc" } },
        take: 50,
      },
      crewCredits: {
        include: { movie: { include: movieListInclude } },
        orderBy: { movie: { releaseDate: "desc" } },
        take: 50,
      },
    },
  });
}

/** Increment movie view count */
export async function incrementViewCount(movieId: string) {
  await prisma.movie.update({
    where: { id: movieId },
    data: { viewCount: { increment: 1 } },
  });
}
