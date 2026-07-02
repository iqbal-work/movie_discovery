// Seed script - populates database with initial data
// Run: npm run db:seed

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { GENRES, COUNTRIES, LANGUAGES, COLLECTIONS } from "../src/lib/constants";

if (!process.env.DATABASE_URL) {
  console.error("❌ DATABASE_URL is not set. Check your .env file.");
  process.exit(1);
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

function hasId<T extends { id: string }>(value: T | null): value is T {
  return value !== null;
}

async function main() {
  console.log("🌱 Seeding database...");
  await prisma.$connect();

  // 1. Seed Genres
  console.log("  → Seeding genres...");
  for (const genre of GENRES) {
    await prisma.genre.upsert({
      where: { slug: genre.slug },
      update: {},
      create: { name: genre.name, slug: genre.slug },
    });
  }

  // 2. Seed Countries
  console.log("  → Seeding countries...");
  for (const country of COUNTRIES) {
    await prisma.country.upsert({
      where: { slug: country.slug },
      update: {},
      create: { name: country.name, code: country.code, slug: country.slug },
    });
  }

  // 3. Seed Languages
  console.log("  → Seeding languages...");
  for (const language of LANGUAGES) {
    await prisma.language.upsert({
      where: { slug: language.slug },
      update: {},
      create: { name: language.name, code: language.code, slug: language.slug },
    });
  }

  // 4. Seed Collections
  console.log("  → Seeding collections...");
  for (const collection of COLLECTIONS) {
    await prisma.collection.upsert({
      where: { slug: collection.slug },
      update: {},
      create: {
        name: collection.name,
        slug: collection.slug,
        description: `The complete ${collection.name} collection.`,
      },
    });
  }

  // 5. Seed Streaming Providers
  console.log("  → Seeding streaming providers...");
  const providers = [
    { name: "Netflix", tmdbId: 8, logoPath: "/9A1JSVmSxsyaBK4SUFaYwUhw0eu.jpg" },
    { name: "Amazon Prime Video", tmdbId: 9, logoPath: "/emthp39XA2YScoYL1p0s6AHgHpc.jpg" },
    { name: "Disney Plus", tmdbId: 337, logoPath: "/7rwgEs15tFwyR9NPQ5vpzxTj19Q.jpg" },
    { name: "HBO Max", tmdbId: 384, logoPath: "/cjFhYrLSzEqSDyXGvYfAdPQHVDC.jpg" },
    { name: "Hulu", tmdbId: 15, logoPath: "/giwM8XX4V2AQb9vsoN7ykki68fZ.jpg" },
    { name: "Apple TV Plus", tmdbId: 350, logoPath: "/4KAy30EHvREMmlK6X4zGDcTHf8I.jpg" },
    { name: " Paramount Plus", tmdbId: 531, logoPath: "/bzESSaiA2VT8VjJwD2x7JXV3KUR.jpg" },
    { name: "Peacock", tmdbId: 386, logoPath: "/ocS4HWgAPkFK38xVOTjK6Gytqby.jpg" },
  ];
  for (const provider of providers) {
    await prisma.streamingProvider.upsert({
      where: { name: provider.name.trim() },
      update: {},
      create: {
        name: provider.name.trim(),
        tmdbId: provider.tmdbId,
        logoPath: provider.logoPath,
        type: "FLATRATE",
      },
    });
  }

  // 6. Create demo admin user
  console.log("  → Creating demo admin user...");
  const bcrypt = await import("bcryptjs");
  const hashedPassword = await bcrypt.hash("admin123", 12);
  await prisma.user.upsert({
    where: { email: "admin@moviehub.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@moviehub.com",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  // 7. Create sample movies
  console.log("  → Creating sample movies...");
  const actionGenre = await prisma.genre.findFirst({ where: { slug: "action" } });
  const scifiGenre = await prisma.genre.findFirst({ where: { slug: "sci-fi" } });
  const dramaGenre = await prisma.genre.findFirst({ where: { slug: "drama" } });
  const usCountry = await prisma.country.findFirst({ where: { slug: "united-states" } });
  const enLang = await prisma.language.findFirst({ where: { slug: "english" } });

  const sampleMovies = [
    {
      title: "Inception",
      slug: "inception",
      originalTitle: "Inception",
      tagline: "Your mind is the scene of the crime.",
      overview: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.",
      posterPath: "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
      backdropPath: "/s3TBrRGB1iav7gFOCNx3H31MoES.jpg",
      trailerKey: "YoHD9XEInc0",
      runtime: 148,
      releaseDate: new Date("2010-07-15"),
      releaseYear: 2010,
      ageRating: "PG-13",
      imdbId: "tt1375666",
      imdbRating: 8.8,
      imdbVotes: 2300000,
      tmdbRating: 8.4,
      tmdbVotes: 34000,
      popularity: 95.5,
      isFeatured: true,
      isTrending: true,
      budget: BigInt(160000000),
      revenue: BigInt(836818811),
      genres: [actionGenre, scifiGenre].filter(hasId),
      countries: [usCountry].filter(hasId),
      languages: [enLang].filter(hasId),
    },
    {
      title: "The Dark Knight",
      slug: "the-dark-knight",
      originalTitle: "The Dark Knight",
      tagline: "Why so serious?",
      overview: "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets.",
      posterPath: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
      backdropPath: "/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg",
      trailerKey: "EXeTwQWrcwY",
      runtime: 152,
      releaseDate: new Date("2008-07-18"),
      releaseYear: 2008,
      ageRating: "PG-13",
      imdbId: "tt0468569",
      imdbRating: 9.0,
      imdbVotes: 2700000,
      tmdbRating: 8.5,
      tmdbVotes: 31000,
      popularity: 90.2,
      isFeatured: true,
      isTrending: false,
      budget: BigInt(185000000),
      revenue: BigInt(1004558444),
      genres: [actionGenre, dramaGenre].filter(hasId),
      countries: [usCountry].filter(hasId),
      languages: [enLang].filter(hasId),
    },
    {
      title: "Interstellar",
      slug: "interstellar",
      originalTitle: "Interstellar",
      tagline: "Mankind was born on Earth. It was never meant to die here.",
      overview: "The adventures of a group of explorers who make use of a newly discovered rift in space-time to surpass the limits on human space travel and conquer the vast distances involved in an interstellar voyage.",
      posterPath: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
      backdropPath: "/pbrkL804c8yAv3zBZR4QPEafpAR.jpg",
      trailerKey: "zSWdZVtXT7E",
      runtime: 169,
      releaseDate: new Date("2014-11-05"),
      releaseYear: 2014,
      ageRating: "PG-13",
      imdbId: "tt0816692",
      imdbRating: 8.7,
      imdbVotes: 1900000,
      tmdbRating: 8.4,
      tmdbVotes: 35000,
      popularity: 88.0,
      isFeatured: true,
      isTrending: true,
      budget: BigInt(165000000),
      revenue: BigInt(701729206),
      genres: [scifiGenre, dramaGenre].filter(hasId),
      countries: [usCountry].filter(hasId),
      languages: [enLang].filter(hasId),
    },
  ];

  for (const movieData of sampleMovies) {
    const { genres, countries, languages, ...data } = movieData;
    const movie = await prisma.movie.upsert({
      where: { slug: data.slug },
      update: {},
      create: {
        ...data,
        status: "RELEASED",
        genres: genres.length > 0 ? { create: genres.map((g) => ({ genreId: g.id })) } : undefined,
        countries: countries.length > 0 ? { create: countries.map((c) => ({ countryId: c.id })) } : undefined,
        languages: languages.length > 0 ? { create: languages.map((l) => ({ languageId: l.id })) } : undefined,
      },
    });

    // Add cast
    const castNames = ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page", "Tom Hardy"];
    for (let i = 0; i < castNames.length; i++) {
      const person = await prisma.person.upsert({
        where: { slug: castNames[i].toLowerCase().replace(/\s+/g, "-") },
        update: {},
        create: {
          name: castNames[i],
          slug: castNames[i].toLowerCase().replace(/\s+/g, "-"),
          profilePath: null,
          knownFor: "Acting",
          popularity: 80 - i * 10,
        },
      });
      await prisma.movieCast.create({
        data: { movieId: movie.id, personId: person.id, order: i, character: `Character ${i + 1}` },
      }).catch(() => {});
    }

    // Add director
    const director = await prisma.person.upsert({
      where: { slug: "christopher-nolan" },
      update: {},
      create: {
        name: "Christopher Nolan",
        slug: "christopher-nolan",
        knownFor: "Directing",
        popularity: 95,
        biography: "Christopher Edward Nolan is a British-American film director, producer, and screenwriter.",
      },
    });
    await prisma.movieCrew.create({
      data: { movieId: movie.id, personId: director.id, department: "Directing", job: "Director" },
    }).catch(() => {});
  }

  console.log("\n✅ Seed completed successfully!");
  console.log("   Admin login: admin@moviehub.com / admin123");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
