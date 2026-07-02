# 🎬 MovieHub - Modern Movie Discovery Platform

A production-ready, SEO-optimized movie and TV show discovery website built with Next.js, TypeScript, and Prisma. Discover movies from around the world, find streaming sources, and manage your personal collection.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC)

## ✨ Features

### 🏠 Homepage
- Hero banner slider with featured movies
- Trending movies & TV shows
- Latest releases & upcoming movies
- Top rated movies
- Popular actors & directors
- Browse by genre, country, language
- Recently added content

### 🎭 Browse & Discover
- **22 Genres**: Action, Adventure, Animation, Anime, Biography, Comedy, Crime, Documentary, Drama, Family, Fantasy, History, Horror, Music, Musical, Mystery, Romance, Sci-Fi, Sport, Thriller, War, Western
- **34 Countries**: US, UK, India, Bangladesh, Japan, Korea, China, and more
- **29 Languages**: English, Hindi, Bengali, Korean, Japanese, Spanish, and more
- Dedicated SEO-friendly pages for each

### 🔍 Advanced Search & Filters
- Instant autocomplete search
- Filter by genre, country, language, year, rating, runtime, age rating
- Multiple filters simultaneously
- 12 sorting options (trending, popularity, rating, A-Z, box office, etc.)

### 📄 Detail Pages
- **Movie/TV pages**: Full cast, crew, trailers, streaming availability, similar movies, recommendations
- **Actor pages**: Biography, filmography, awards, photos
- **Director pages**: Filmography, biography, awards
- **Collections**: Marvel, DC, Harry Potter, Star Wars, and more

### 👤 User Accounts
- Email/password and Google OAuth authentication
- Favorites & watchlists
- Rate movies & write reviews
- Profile customization
- Recently viewed history

### 🛡️ Admin Dashboard
- Movie & TV show management
- User management
- Reviews moderation
- Analytics overview
- Category, country, language management

### 🚀 SEO & Performance
- Server-side rendering (SSR)
- Dynamic sitemap.xml
- robots.txt
- JSON-LD structured data (Movie, TVSeries, Person schemas)
- Open Graph & Twitter Cards
- Canonical URLs
- PWA manifest
- Image optimization
- SEO-friendly URLs

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Auth | NextAuth.js |
| Icons | Lucide React |
| Validation | Zod |

## 📦 Installation

### Prerequisites
- Node.js 18+
- PostgreSQL database
- npm

### Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment variables** — edit `.env` with your database URL and API keys.

3. **Set up the database:**
```bash
# Create the database schema
npx prisma db push

# Generate Prisma client
npx prisma generate

# Seed initial data (genres, countries, languages, sample movies)
npm run db:seed
```

4. **Run the development server:**
```bash
npm run dev
```

Visit `http://localhost:3000`

## 🔑 Default Admin Account

After seeding, an admin account is created:
- **Email**: `admin@moviehub.com`
- **Password**: `admin123`

## 📁 Project Structure

```
src/
├── app/
│   ├── (main)/              # Public pages (navbar + footer)
│   │   ├── movie/[id]/      # Movie detail page
│   │   ├── person/[id]/     # Actor/director page
│   │   ├── movies/genre/    # Genre browse pages
│   │   ├── movies/country/  # Country browse pages
│   │   ├── movies/language/ # Language browse pages
│   │   ├── collection/      # Collection pages
│   │   ├── browse/          # Advanced browse with filters
│   │   ├── search/          # Search results
│   │   ├── actors/          # Actors index
│   │   └── directors/       # Directors index
│   ├── (auth)/              # Auth pages (minimal layout)
│   │   ├── login/
│   │   ├── register/
│   │   └── forgot-password/
│   ├── (dashboard)/         # Authenticated user area
│   │   ├── profile/
│   │   ├── favorites/
│   │   ├── watchlist/
│   │   ├── reviews/
│   │   └── admin/           # Admin-only area
│   ├── api/                 # REST API routes
│   │   ├── auth/            # NextAuth + register
│   │   ├── movies/          # Movies CRUD
│   │   ├── search/          # Autocomplete API
│   │   ├── favorites/       # Favorites toggle
│   │   ├── watchlist/       # Watchlist toggle
│   │   └── reviews/         # Reviews CRUD
│   ├── layout.tsx           # Root layout
│   ├── globals.css          # Global styles
│   ├── sitemap.ts           # Dynamic sitemap
│   ├── robots.ts            # robots.txt
│   └── manifest.ts          # PWA manifest
├── components/
│   ├── ui/                  # Reusable UI (Button, Badge, Skeleton, etc.)
│   ├── layout/              # Navbar, Footer, ThemeProvider
│   ├── homepage/            # HeroSlider, MovieRow, GenreGrid
│   ├── movie/               # MovieCard, PersonCard
│   ├── search/              # FilterSidebar, BrowsePageClient
│   ├── auth/                # LoginForm, RegisterForm
│   ├── dashboard/           # ProfileSettings
│   └── admin/               # AdminSidebar, StatCard, MovieTable
├── lib/
│   ├── prisma.ts            # Prisma client singleton
│   ├── auth.ts              # NextAuth configuration
│   ├── session.ts           # Server-side session helpers
│   ├── api-utils.ts         # Query builders & helpers
│   ├── utils.ts             # Utility functions
│   └── constants.ts         # App constants (genres, countries, etc.)
├── types/
│   └── index.ts             # Shared TypeScript types
└── generated/
    └── prisma/              # Generated Prisma client (auto)
```

## 🔌 API Documentation

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/movies` | List movies with filters & pagination |
| GET | `/api/search?q=` | Autocomplete search |
| GET | `/api/reviews?movieId=` | Get reviews for a movie |

### Authenticated Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/forgot-password` | Request password reset |
| GET/POST | `/api/favorites` | Get/toggle favorites |
| GET/POST | `/api/watchlist` | Get/toggle watchlist |
| POST | `/api/reviews` | Create a review |
| PATCH | `/api/user/profile` | Update profile |

### Query Parameters (Movies API)

```
GET /api/movies?page=1&pageSize=20&sort=popularity.desc&genre=action&country=japan&yearFrom=2020&ratingFrom=7
```

## 🎨 Design Features

- **Dark mode** (default) and **light mode** support
- **Glassmorphism** effects on navigation
- **Responsive** mobile-first design
- **Skeleton loaders** for better UX
- **Smooth animations** and transitions
- **Lazy loading** images

## 📊 Database Schema

The Prisma schema includes models for:
- Users, Accounts, Sessions (NextAuth)
- Movies, Seasons, Episodes (TV shows)
- Genres, Countries, Languages
- People (Actors, Directors, Crew)
- Cast & Crew relationships
- Production Companies
- Streaming Providers
- Collections
- User interactions (Favorites, Watchlist, Reviews, Ratings)
- Import logs (for admin data imports)

## 🚀 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Connect repository to Vercel
3. Add environment variables
4. Deploy

### Manual Build

```bash
npm run build
npm start
```

## 📝 Environment Variables

```env
DATABASE_URL="postgresql://user:pass@localhost:5432/moviehub"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
TMDB_API_KEY=""
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## 📄 License

MIT License - feel free to use this project for your own movie discovery platform.

---

Built with ❤️ for movie lovers everywhere.
