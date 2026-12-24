import { Crown } from "lucide-react";

type CrownsProps = {
  rating: number;
  size?: number;
};

export function Crowns({ rating, size = 16 }: CrownsProps) {
  const clamped = Math.max(0, Math.min(5, rating));

  return (
    <span
      role="img"
      className="inline-flex items-center gap-0.5 align-middle"
      aria-label={`成績のよさ 5点中${clamped.toFixed(1)}点`}
    >
      {[1, 2, 3, 4, 5].map((index) => {
        const fillPercent =
          Math.max(0, Math.min(1, clamped - (index - 1))) * 100;

        return (
          <span
            key={index}
            className="relative inline-block shrink-0"
            style={{ width: size, height: size }}
          >
            <Crown size={size} className="text-zinc-200" strokeWidth={2} />
            {fillPercent > 0 && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <Crown
                  size={size}
                  className="fill-emerald-500 text-emerald-500"
                  strokeWidth={2}
                />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}