// Application constants and configuration

export const APP_NAME = "MovieHub";
export const APP_DESCRIPTION = "Discover movies and TV shows from around the world";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// Image sizes for TMDb
export const IMAGE_SIZES = {
  poster: { small: "w185", medium: "w342", large: "w500", original: "original" },
  backdrop: { small: "w300", medium: "w780", large: "w1280", original: "original" },
  profile: { small: "w45", medium: "w185", large: "h632", original: "original" },
  still: { small: "w185", medium: "w300", large: "original" },
} as const;

// All supported genres
export const GENRES = [
  { name: "Action", slug: "action" },
  { name: "Adventure", slug: "adventure" },
  { name: "Animation", slug: "animation" },
  { name: "Anime", slug: "anime" },
  { name: "Biography", slug: "biography" },
  { name: "Comedy", slug: "comedy" },
  { name: "Crime", slug: "crime" },
  { name: "Documentary", slug: "documentary" },
  { name: "Drama", slug: "drama" },
  { name: "Family", slug: "family" },
  { name: "Fantasy", slug: "fantasy" },
  { name: "History", slug: "history" },
  { name: "Horror", slug: "horror" },
  { name: "Music", slug: "music" },
  { name: "Musical", slug: "musical" },
  { name: "Mystery", slug: "mystery" },
  { name: "Romance", slug: "romance" },
  { name: "Sci-Fi", slug: "sci-fi" },
  { name: "Sport", slug: "sport" },
  { name: "Thriller", slug: "thriller" },
  { name: "War", slug: "war" },
  { name: "Western", slug: "western" },
] as const;

// All supported countries
export const COUNTRIES = [
  { name: "United States", code: "US", slug: "united-states" },
  { name: "United Kingdom", code: "GB", slug: "united-kingdom" },
  { name: "Canada", code: "CA", slug: "canada" },
  { name: "India", code: "IN", slug: "india" },
  { name: "Bangladesh", code: "BD", slug: "bangladesh" },
  { name: "Pakistan", code: "PK", slug: "pakistan" },
  { name: "China", code: "CN", slug: "china" },
  { name: "Japan", code: "JP", slug: "japan" },
  { name: "South Korea", code: "KR", slug: "south-korea" },
  { name: "Thailand", code: "TH", slug: "thailand" },
  { name: "Indonesia", code: "ID", slug: "indonesia" },
  { name: "Malaysia", code: "MY", slug: "malaysia" },
  { name: "Singapore", code: "SG", slug: "singapore" },
  { name: "Vietnam", code: "VN", slug: "vietnam" },
  { name: "Philippines", code: "PH", slug: "philippines" },
  { name: "Australia", code: "AU", slug: "australia" },
  { name: "New Zealand", code: "NZ", slug: "new-zealand" },
  { name: "France", code: "FR", slug: "france" },
  { name: "Germany", code: "DE", slug: "germany" },
  { name: "Italy", code: "IT", slug: "italy" },
  { name: "Spain", code: "ES", slug: "spain" },
  { name: "Russia", code: "RU", slug: "russia" },
  { name: "Turkey", code: "TR", slug: "turkey" },
  { name: "Brazil", code: "BR", slug: "brazil" },
  { name: "Mexico", code: "MX", slug: "mexico" },
  { name: "Argentina", code: "AR", slug: "argentina" },
  { name: "Egypt", code: "EG", slug: "egypt" },
  { name: "Nigeria", code: "NG", slug: "nigeria" },
  { name: "South Africa", code: "ZA", slug: "south-africa" },
  { name: "Saudi Arabia", code: "SA", slug: "saudi-arabia" },
  { name: "United Arab Emirates", code: "AE", slug: "united-arab-emirates" },
  { name: "Nepal", code: "NP", slug: "nepal" },
  { name: "Sri Lanka", code: "LK", slug: "sri-lanka" },
  { name: "Myanmar", code: "MM", slug: "myanmar" },
] as const;

// All supported languages
export const LANGUAGES = [
  { name: "English", code: "en", slug: "english" },
  { name: "Hindi", code: "hi", slug: "hindi" },
  { name: "Bengali", code: "bn", slug: "bengali" },
  { name: "Urdu", code: "ur", slug: "urdu" },
  { name: "Mandarin", code: "zh", slug: "mandarin" },
  { name: "Cantonese", code: "yue", slug: "cantonese" },
  { name: "Japanese", code: "ja", slug: "japanese" },
  { name: "Korean", code: "ko", slug: "korean" },
  { name: "Thai", code: "th", slug: "thai" },
  { name: "Tamil", code: "ta", slug: "tamil" },
  { name: "Telugu", code: "te", slug: "telugu" },
  { name: "Malayalam", code: "ml", slug: "malayalam" },
  { name: "Kannada", code: "kn", slug: "kannada" },
  { name: "Marathi", code: "mr", slug: "marathi" },
  { name: "Punjabi", code: "pa", slug: "punjabi" },
  { name: "Gujarati", code: "gu", slug: "gujarati" },
  { name: "French", code: "fr", slug: "french" },
  { name: "German", code: "de", slug: "german" },
  { name: "Spanish", code: "es", slug: "spanish" },
  { name: "Portuguese", code: "pt", slug: "portuguese" },
  { name: "Italian", code: "it", slug: "italian" },
  { name: "Russian", code: "ru", slug: "russian" },
  { name: "Arabic", code: "ar", slug: "arabic" },
  { name: "Turkish", code: "tr", slug: "turkish" },
  { name: "Indonesian", code: "id", slug: "indonesian" },
  { name: "Vietnamese", code: "vi", slug: "vietnamese" },
  { name: "Malay", code: "ms", slug: "malay" },
  { name: "Nepali", code: "ne", slug: "nepali" },
  { name: "Sinhala", code: "si", slug: "sinhala" },
] as const;

// Sorting options
export const SORT_OPTIONS = [
  { label: "Trending", value: "trending" },
  { label: "Most Popular", value: "popularity.desc" },
  { label: "Highest Rated", value: "rating.desc" },
  { label: "Most Viewed", value: "views.desc" },
  { label: "Most Voted", value: "votes.desc" },
  { label: "Latest Release", value: "release_date.desc" },
  { label: "Oldest Release", value: "release_date.asc" },
  { label: "A-Z", value: "title.asc" },
  { label: "Z-A", value: "title.desc" },
  { label: "Runtime (Long)", value: "runtime.desc" },
  { label: "Runtime (Short)", value: "runtime.asc" },
  { label: "Box Office", value: "revenue.desc" },
] as const;

// Default pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

// Collections
export const COLLECTIONS = [
  { name: "Marvel Cinematic Universe", slug: "marvel" },
  { name: "DC Extended Universe", slug: "dc" },
  { name: "Harry Potter", slug: "harry-potter" },
  { name: "Star Wars", slug: "star-wars" },
  { name: "Fast & Furious", slug: "fast-and-furious" },
  { name: "James Bond", slug: "james-bond" },
  { name: "Mission Impossible", slug: "mission-impossible" },
  { name: "Jurassic Park", slug: "jurassic-park" },
  { name: "Disney Classics", slug: "disney" },
  { name: "Pixar Movies", slug: "pixar" },
] as const;

// Age ratings
export const AGE_RATINGS = [
  "G",
  "PG",
  "PG-13",
  "R",
  "NC-17",
  "TV-Y",
  "TV-Y7",
  "TV-G",
  "TV-PG",
  "TV-14",
  "TV-MA",
  "U",
  "12A",
  "12",
  "15",
  "18",
] as const;
