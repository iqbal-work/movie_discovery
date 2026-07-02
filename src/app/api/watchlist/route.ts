// Watchlist API - manage user watchlist
// GET /api/watchlist, POST /api/watchlist

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const watchlist = await prisma.watchlistItem.findMany({
      where: { userId: user.id },
      include: {
        movie: {
          include: { genres: { include: { genre: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(watchlist);
  } catch (error) {
    console.error("Get watchlist error:", error);
    return NextResponse.json({ error: "Failed to fetch watchlist" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { movieId, status } = await req.json();
    if (!movieId) {
      return NextResponse.json({ error: "Movie ID required" }, { status: 400 });
    }

    const existing = await prisma.watchlistItem.findUnique({
      where: { userId_movieId: { userId: user.id, movieId } },
    });

    if (existing) {
      await prisma.watchlistItem.delete({
        where: { id: existing.id },
      });
      return NextResponse.json({ action: "removed" });
    } else {
      await prisma.watchlistItem.create({
        data: {
          userId: user.id,
          movieId,
          status: status || "WANT_TO_WATCH",
        },
      });
      return NextResponse.json({ action: "added" });
    }
  } catch (error) {
    console.error("Toggle watchlist error:", error);
    return NextResponse.json({ error: "Failed to toggle watchlist" }, { status: 500 });
  }
}
