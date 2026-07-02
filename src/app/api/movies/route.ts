// Movies API - public REST endpoint for movies listing
// GET /api/movies?page=1&sort=popularity.desc&genre=action

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { buildMovieWhereClause, buildOrderByClause, movieListInclude } from "@/lib/api-utils";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "@/lib/constants";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const pageSize = Math.min(
      MAX_PAGE_SIZE,
      parseInt(searchParams.get("pageSize") || String(DEFAULT_PAGE_SIZE))
    );
    const sort = searchParams.get("sort") || "popularity.desc";

    const filters = {
      genre: searchParams.get("genre") || undefined,
      country: searchParams.get("country") || undefined,
      language: searchParams.get("language") || undefined,
      yearFrom: searchParams.get("yearFrom") || undefined,
      yearTo: searchParams.get("yearTo") || undefined,
      ratingFrom: searchParams.get("ratingFrom") || undefined,
      ratingTo: searchParams.get("ratingTo") || undefined,
      runtimeFrom: searchParams.get("runtimeFrom") || undefined,
      runtimeTo: searchParams.get("runtimeTo") || undefined,
      ageRating: searchParams.get("ageRating") || undefined,
      search: searchParams.get("q") || undefined,
    };

    const where: Prisma.MovieWhereInput = buildMovieWhereClause(filters);
    const orderBy = buildOrderByClause(sort);
    const skip = (page - 1) * pageSize;

    const [movies, total] = await Promise.all([
      prisma.movie.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
        include: movieListInclude,
      }),
      prisma.movie.count({ where }),
    ]);

    return NextResponse.json({
      items: movies,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      hasMore: skip + pageSize < total,
    });
  } catch (error) {
    console.error("Movies API error:", error);
    return NextResponse.json({ error: "Failed to fetch movies" }, { status: 500 });
  }
}
