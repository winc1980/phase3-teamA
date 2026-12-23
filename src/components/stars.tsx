"use client";

import { useId } from "react";

type StarsProps = {
  rating: number;
  size?: number;
};

export function Stars({ rating, size = 16 }: StarsProps) {
  const baseId = useId();
  const clamped = Math.max(0, Math.min(5, rating));

  return (
    <span
      className="inline-flex items-center gap-0.5 align-middle"
      aria-label={`5点中${clamped.toFixed(1)}点`}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const fillPercent = Math.max(0, Math.min(1, clamped - index)) * 100;
        const gradId = `${baseId}-star-${index}`;

        return (
          <svg
            key={index}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="shrink-0"
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset={`${fillPercent}%`} stopColor="#eab308" />
                <stop offset={`${fillPercent}%`} stopColor="#e4e4e7" />
              </linearGradient>
            </defs>
            <path
              d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53-4.74-4.62 6.56-.95L12 2.5z"
              fill={`url(#${gradId})`}
            />
          </svg>
        );
      })}
    </span>
  );
}