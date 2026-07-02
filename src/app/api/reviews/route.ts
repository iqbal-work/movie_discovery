// Reviews API - create, list, and manage reviews
// GET /api/reviews?movieId=..., POST /api/reviews

import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const reviewSchema = z.object({
  movieId: z.string(),
  title: z.string().max(200).optional(),
  content: z.string().min(10, "Review must be at least 10 characters"),
  spoiler: z.boolean().default(false),
  rating: z.number().min(0.5).max(10).optional(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const movieId = searchParams.get("movieId");

    const where = movieId ? { movieId } : {};
    const reviews = await prisma.review.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, image: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(reviews);
  } catch (error) {
    console.error("Get reviews error:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validated = reviewSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.errors[0].message },
        { status: 400 }
      );
    }

    const { movieId, title, content, spoiler, rating } = validated.data;

    // Check for existing review by this user
    const existing = await prisma.review.findFirst({
      where: { userId: user.id, movieId },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You have already reviewed this movie" },
        { status: 409 }
      );
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        userId: user.id,
        movieId,
        title,
        content,
        spoiler,
      },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
    });

    // Also add rating if provided
    if (rating) {
      await prisma.rating.upsert({
        where: {
          userId_movieId: { userId: user.id, movieId },
        },
        update: { value: rating },
        create: { userId: user.id, movieId, value: rating },
      });
    }

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error("Create review error:", error);
    return NextResponse.json({ error: "Failed to create review" }, { status: 500 });
  }
}
