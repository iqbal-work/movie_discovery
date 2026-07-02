// Search autocomplete API
// GET /api/search?q=...

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();

    if (!q || q.length < 2) {
      return NextResponse.json({ movies: [], people: [], total: 0 });
    }

    const [movies, people] = await Promise.all([
      prisma.movie.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { originalTitle: { contains: q, mode: "insensitive" } },
          ],
        },
        orderBy: { popularity: "desc" },
        take: 8,
        select: {
          id: true,
          title: true,
          posterPath: true,
          releaseYear: true,
          tmdbRating: true,
        },
      }),
      prisma.person.findMany({
        where: {
          name: { contains: q, mode: "insensitive" },
        },
        orderBy: { popularity: "desc" },
        take: 5,
        select: {
          id: true,
          name: true,
          profilePath: true,
          knownFor: true,
        },
      }),
    ]);

    return NextResponse.json({
      movies,
      people,
      total: movies.length + people.length,
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
