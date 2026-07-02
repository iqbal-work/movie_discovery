// Dynamic sitemap generator
// Generates /sitemap.xml

import { MetadataRoute } from "next";
import prisma from "@/lib/prisma";
import { GENRES, COUNTRIES, LANGUAGES, COLLECTIONS, APP_URL } from "@/lib/constants";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${APP_URL}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${APP_URL}/browse`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${APP_URL}/search`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${APP_URL}/actors`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${APP_URL}/directors`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${APP_URL}/login`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.4 },
    { url: `${APP_URL}/register`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.4 },
  ];

  // Genre pages
  const genreRoutes: MetadataRoute.Sitemap = GENRES.map((g) => ({
    url: `${APP_URL}/movies/genre/${g.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Country pages
  const countryRoutes: MetadataRoute.Sitemap = COUNTRIES.map((c) => ({
    url: `${APP_URL}/movies/country/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // Language pages
  const languageRoutes: MetadataRoute.Sitemap = LANGUAGES.map((l) => ({
    url: `${APP_URL}/movies/language/${l.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // Collection pages
  const collectionRoutes: MetadataRoute.Sitemap = COLLECTIONS.map((c) => ({
    url: `${APP_URL}/collection/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  // Dynamic movie pages
  const movies = await prisma.movie.findMany({
    select: { id: true, updatedAt: true },
    take: 5000,
  });
  const movieRoutes: MetadataRoute.Sitemap = movies.map((m) => ({
    url: `${APP_URL}/movie/${m.id}`,
    lastModified: m.updatedAt,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  // Dynamic person pages
  const people = await prisma.person.findMany({
    select: { id: true, updatedAt: true },
    take: 2000,
  });
  const personRoutes: MetadataRoute.Sitemap = people.map((p) => ({
    url: `${APP_URL}/person/${p.id}`,
    lastModified: p.updatedAt,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...genreRoutes,
    ...countryRoutes,
    ...languageRoutes,
    ...collectionRoutes,
    ...movieRoutes,
    ...personRoutes,
  ];
}
