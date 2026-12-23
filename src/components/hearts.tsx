"use client";

import { useId } from "react";

type HeartsProps = {
  rating: number;
  size?: number;
};

export function Hearts({ rating, size = 16 }: HeartsProps) {
  const baseId = useId();
  const clamped = Math.max(0, Math.min(5, rating));

  return (
    <span
      className="inline-flex items-center gap-0.5 align-middle"
      aria-label={`5点中${clamped.toFixed(1)}点`}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const fillPercent = Math.max(0, Math.min(1, clamped - index)) * 100;
        const gradId = `${baseId}-heart-${index}`;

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
                <stop offset={`${fillPercent}%`} stopColor="#e11d48" />
                <stop offset={`${fillPercent}%`} stopColor="#e4e4e7" />
              </linearGradient>
            </defs>
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill={`url(#${gradId})`}
            />
          </svg>
        );
      })}
    </span>
  );
}


