// Advanced Filter Sidebar component

"use client";

import { useState, Fragment } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Filter,
  X,
  ChevronDown,
  Star,
  Calendar,
  Clock,
  Check,
} from "lucide-react";
import { GENRES, COUNTRIES, LANGUAGES, AGE_RATINGS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface FilterSidebarProps {
  isMobile?: boolean;
}

export function FilterSidebar({ isMobile = false }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [openSections, setOpenSections] = useState<string[]>([
    "genre",
    "year",
    "rating",
  ]);

  // Current filter values
  const selectedGenres = searchParams.get("genres")?.split(",").filter(Boolean) || [];
  const selectedCountries = searchParams.get("countries")?.split(",").filter(Boolean) || [];
  const selectedLanguages = searchParams.get("languages")?.split(",").filter(Boolean) || [];
  const yearFrom = searchParams.get("yearFrom") || "";
  const yearTo = searchParams.get("yearTo") || "";
  const ratingFrom = searchParams.get("ratingFrom") || "";
  const ratingTo = searchParams.get("ratingTo") || "";
  const runtimeFrom = searchParams.get("runtimeFrom") || "";
  const runtimeTo = searchParams.get("runtimeTo") || "";
  const ageRating = searchParams.get("ageRating") || "";

  const toggleSection = (section: string) => {
    setOpenSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  };

  const updateFilter = (key: string, value: string | string[]) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (Array.isArray(value)) {
      if (value.length > 0) {
        params.set(key, value.join(","));
      } else {
        params.delete(key);
      }
    } else if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  const toggleArrayFilter = (key: string, value: string, current: string[]) => {
    const newValue = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    updateFilter(key, newValue);
  };

  const clearAll = () => {
    const params = new URLSearchParams();
    const sort = searchParams.get("sort");
    if (sort) params.set("sort", sort);
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  const hasActiveFilters =
    selectedGenres.length > 0 ||
    selectedCountries.length > 0 ||
    selectedLanguages.length > 0 ||
    yearFrom ||
    yearTo ||
    ratingFrom ||
    ratingTo ||
    ageRating;

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Filter className="h-5 w-5" /> Filters
        </h2>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Genre Filter */}
      <FilterSection
        title="Genre"
        isOpen={openSections.includes("genre")}
        onToggle={() => toggleSection("genre")}
      >
        <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
          {GENRES.map((g) => (
            <FilterCheckbox
              key={g.slug}
              label={g.name}
              checked={selectedGenres.includes(g.slug)}
              onChange={() => toggleArrayFilter("genres", g.slug, selectedGenres)}
            />
          ))}
        </div>
      </FilterSection>

      {/* Year Filter */}
      <FilterSection
        title="Release Year"
        icon={Calendar}
        isOpen={openSections.includes("year")}
        onToggle={() => toggleSection("year")}
      >
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="From"
            value={yearFrom}
            onChange={(e) => updateFilter("yearFrom", e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            min="1900"
            max="2030"
          />
          <span className="text-gray-500">—</span>
          <input
            type="number"
            placeholder="To"
            value={yearTo}
            onChange={(e) => updateFilter("yearTo", e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            min="1900"
            max="2030"
          />
        </div>
      </FilterSection>

      {/* Rating Filter */}
      <FilterSection
        title="Rating"
        icon={Star}
        isOpen={openSections.includes("rating")}
        onToggle={() => toggleSection("rating")}
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min"
              value={ratingFrom}
              onChange={(e) => updateFilter("ratingFrom", e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              min="0"
              max="10"
              step="0.1"
            />
            <span className="text-gray-500">—</span>
            <input
              type="number"
              placeholder="Max"
              value={ratingTo}
              onChange={(e) => updateFilter("ratingTo", e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              min="0"
              max="10"
              step="0.1"
            />
          </div>
          {/* Quick rating presets */}
          <div className="flex flex-wrap gap-2">
            {[
              { label: "9+", value: "9" },
              { label: "8+", value: "8" },
              { label: "7+", value: "7" },
              { label: "6+", value: "6" },
            ].map((preset) => (
              <button
                key={preset.value}
                onClick={() => updateFilter("ratingFrom", preset.value)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                  ratingFrom === preset.value
                    ? "bg-primary-600 text-white"
                    : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </FilterSection>

      {/* Runtime Filter */}
      <FilterSection
        title="Runtime"
        icon={Clock}
        isOpen={openSections.includes("runtime")}
        onToggle={() => toggleSection("runtime")}
      >
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min (min)"
            value={runtimeFrom}
            onChange={(e) => updateFilter("runtimeFrom", e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            min="0"
          />
          <span className="text-gray-500">—</span>
          <input
            type="number"
            placeholder="Max (min)"
            value={runtimeTo}
            onChange={(e) => updateFilter("runtimeTo", e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            min="0"
          />
        </div>
      </FilterSection>

      {/* Country Filter */}
      <FilterSection
        title="Country"
        isOpen={openSections.includes("country")}
        onToggle={() => toggleSection("country")}
      >
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          {COUNTRIES.map((c) => (
            <FilterCheckbox
              key={c.slug}
              label={c.name}
              checked={selectedCountries.includes(c.slug)}
              onChange={() => toggleArrayFilter("countries", c.slug, selectedCountries)}
            />
          ))}
        </div>
      </FilterSection>

      {/* Language Filter */}
      <FilterSection
        title="Language"
        isOpen={openSections.includes("language")}
        onToggle={() => toggleSection("language")}
      >
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          {LANGUAGES.map((l) => (
            <FilterCheckbox
              key={l.slug}
              label={l.name}
              checked={selectedLanguages.includes(l.slug)}
              onChange={() => toggleArrayFilter("languages", l.slug, selectedLanguages)}
            />
          ))}
        </div>
      </FilterSection>

      {/* Age Rating Filter */}
      <FilterSection
        title="Age Rating"
        isOpen={openSections.includes("age")}
        onToggle={() => toggleSection("age")}
      >
        <div className="flex flex-wrap gap-2">
          {AGE_RATINGS.map((rating) => (
            <button
              key={rating}
              onClick={() =>
                updateFilter("ageRating", ageRating === rating ? "" : rating)
              }
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-medium transition-colors",
                ageRating === rating
                  ? "bg-primary-600 text-white"
                  : "bg-gray-800 text-gray-300 hover:bg-gray-700"
              )}
            >
              {rating}
            </button>
          ))}
        </div>
      </FilterSection>
    </div>
  );
}

function FilterSection({
  title,
  icon: Icon,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  icon?: typeof Calendar;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-gray-800 py-3">
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full py-1 text-sm font-medium text-gray-200 hover:text-white transition-colors"
      >
        <span className="flex items-center gap-2">
          {Icon && <Icon className="h-4 w-4 text-gray-400" />}
          {title}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-gray-400 transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </button>
      {isOpen && (
        <div className="mt-3 animate-slide-down">{children}</div>
      )}
    </div>
  );
}

function FilterCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      onClick={onChange}
      className="flex items-center gap-2 w-full py-1.5 text-sm text-gray-300 hover:text-white transition-colors text-left group"
    >
      <span
        className={cn(
          "flex items-center justify-center w-4 h-4 rounded border transition-colors flex-shrink-0",
          checked
            ? "bg-primary-600 border-primary-600"
            : "border-gray-600 group-hover:border-gray-500"
        )}
      >
        {checked && <Check className="h-3 w-3 text-white" />}
      </span>
      {label}
    </button>
  );
}
