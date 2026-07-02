// Star rating display component

import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  className?: string;
}

export function StarRating({
  rating,
  maxStars = 5,
  size = "md",
  showValue = true,
  className,
}: StarRatingProps) {
  const starSize = { sm: 14, md: 18, lg: 24 }[size];
  const normalized = rating / 2; // Convert 10-scale to 5-scale
  const fullStars = Math.floor(normalized);
  const hasHalf = normalized - fullStars >= 0.5;
  const emptyStars = maxStars - fullStars - (hasHalf ? 1 : 0);

  const colorClass =
    rating >= 8
      ? "text-green-400"
      : rating >= 6
      ? "text-yellow-400"
      : rating >= 4
      ? "text-orange-400"
      : "text-red-400";

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center">
        {Array.from({ length: fullStars }).map((_, i) => (
          <Star
            key={`full-${i}`}
            size={starSize}
            className={cn("fill-current", colorClass)}
          />
        ))}
        {hasHalf && (
          <StarHalf
            size={starSize}
            className={cn("fill-current", colorClass)}
          />
        )}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <Star
            key={`empty-${i}`}
            size={starSize}
            className="text-gray-300 dark:text-gray-600"
          />
        ))}
      </div>
      {showValue && (
        <span
          className={cn(
            "ml-1 font-medium",
            size === "sm" ? "text-xs" : "text-sm",
            colorClass
          )}
        >
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
