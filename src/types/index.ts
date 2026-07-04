// Shared TypeScript type definitions

export type Movie = {
  id: string;
  tmdbId?: number;
  title: string;
  slug: string;
  originalTitle?: string;
  tagline?: string;
  overview: string;
  posterPath?: string;
  backdropPath?: string;
  trailerUrl?: string;
  trailerKey?: string;
  runtime?: number;
  releaseDate?: string | Date | null;
  releaseYear?: number;
  budget?: number;
  revenue?: number;
  status: string;
  ageRating?: string;
  imdbRating?: number;
  imdbVotes?: number;
  tmdbRating?: number;
  tmdbVotes?: number;
  popularity?: number;
  isFeatured: boolean;
  isTrending: boolean;
  viewCount: number;
  genres?: { genre: { name: string; slug: string } }[];
  countries?: { country: { name: string; code: string; slug: string } }[];
  languages?: { language: { name: string; slug: string } }[];
  cast?: { person: Person; character?: string }[];
  crew?: { person: Person; department: string; job?: string }[];
  seasons?: Season[];
  streamingProviders?: { streamingProvider: { name: string; logoPath?: string } }[];
  similarMovies?: { similarMovie: Movie }[];
  recommendations?: { recommendedMovie: Movie }[];
  aiSummary?: string;
};

export type Person = {
  id: string;
  tmdbId?: number;
  name: string;
  slug: string;
  profilePath?: string;
  biography?: string;
  birthDate?: string | Date | null;
  deathDate?: string | Date | null;
  placeOfBirth?: string;
  gender?: string;
  knownFor?: string;
  imdbId?: string;
  homepage?: string;
  popularity?: number;
  photoUrls?: string[];
  awards?: string[];
};

export type Season = {
  id: string;
  seasonNumber: number;
  name?: string;
  overview?: string;
  airDate?: string | Date | null;
  episodeCount?: number;
  posterPath?: string;
  episodes?: Episode[];
};

type Episode = {
  id: string;
  episodeNumber: number;
  name: string;
  overview?: string;
  airDate?: string | Date | null;
  runtime?: number;
  stillPath?: string;
};

export type Genre = {
  id: string;
  name: string;
  slug: string;
  tmdbId?: number;
};

export type Country = {
  id: string;
  name: string;
  code: string;
  slug: string;
};

export type Language = {
  id: string;
  name: string;
  code: string;
  slug: string;
};

export type Collection = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  posterPath?: string;
  backdropPath?: string;
  movieCount: number;
  movies?: { movie: Movie }[];
};

export type Review = {
  id: string;
  title?: string;
  content: string;
  spoiler: boolean;
  likes: number;
  createdAt: string | Date;
  user: {
    id: string;
    name: string;
    image?: string;
  };
};

export type User = {
  id: string;
  name?: string;
  email: string;
  image?: string;
  role: string;
  bio?: string;
};

// API response types
export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
};

export type SearchResults = {
  movies: Movie[];
  people: Person[];
  total: number;
};

// Filter types
export type FilterState = {
  genres: string[];
  countries: string[];
  languages: string[];
  yearFrom?: number;
  yearTo?: number;
  ratingFrom?: number;
  ratingTo?: number;
  runtimeFrom?: number;
  runtimeTo?: number;
  ageRating?: string;
  sort: string;
};
