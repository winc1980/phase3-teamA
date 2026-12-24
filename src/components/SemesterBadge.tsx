import { CalendarRange, Snowflake, Sun } from "lucide-react";

/** 桜アイコン（春学期・春Q） */
function SakuraIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2.2c-1.3 1.4-2.1 3.3-1.6 5.2.3 1.1 1 2 1.6 2.6.6-.6 1.3-1.5 1.6-2.6.5-1.9-.3-3.8-1.6-5.2z" />
      <path d="M21.4 9.1c-1.7-.7-3.8-.7-5.4.4-.9.6-1.5 1.5-1.9 2.3.8.4 1.9.7 3 .6 1.9-.2 3.5-1.5 4.3-3.3z" />
      <path d="M17.8 20.1c.1-1.9-.6-3.9-2.2-5-.9-.6-1.9-.9-2.8-1-.1.9 0 2 .5 3 .8 1.8 2.6 2.9 4.5 3z" />
      <path d="M6.2 20.1c1.9-.1 3.7-1.2 4.5-3 .5-1 .6-2.1.5-3-.9.1-1.9.4-2.8 1-1.6 1.1-2.3 3.1-2.2 5z" />
      <path d="M2.6 9.1c.8 1.8 2.4 3.1 4.3 3.3 1.1.1 2.2-.2 3-.6-.4-.8-1-1.7-1.9-2.3-1.6-1.1-3.7-1.1-5.4-.4z" />
      <circle cx="12" cy="12" r="1.7" className="fill-pink-200" />
    </svg>
  );
}

/** もみじアイコン（秋学期・秋Q） */
function MapleLeafIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2l2.1 5.2 4.4-2.2-1.5 4.7 4.5.9-3.6 3.1 1.6 3.2-4.8-.9-.8 3.2h-1.2v2.8h-1.4v-2.8H10l-.8-3.2-4.8.9 1.6-3.2-3.6-3.1 4.5-.9L5.5 5l4.4 2.2L12 2z" />
    </svg>
  );
}

type SemesterBadgeProps = {
  semester?: string | null;
  className?: string;
};

export function SemesterBadge({
  semester,
  className = "",
}: SemesterBadgeProps) {
  const label = semester?.trim();
  if (!label) return null;

  if (label.includes("通年")) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 ${className}`}
      >
        <CalendarRange className="h-3 w-3 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }

  if (label.includes("春")) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border border-pink-200 bg-pink-50 px-2 py-0.5 text-[11px] font-bold text-pink-700 ${className}`}
      >
        <SakuraIcon className="h-3.5 w-3.5 shrink-0 text-pink-500" />
        {label}
      </span>
    );
  }

  if (label.includes("夏")) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700 ${className}`}
      >
        <Sun className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
        {label}
      </span>
    );
  }

  if (label.includes("秋")) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-orange-700 ${className}`}
      >
        <MapleLeafIcon className="h-3.5 w-3.5 shrink-0 text-orange-600" />
        {label}
      </span>
    );
  }

  if (label.includes("冬")) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 ${className}`}
      >
        <Snowflake
          className="h-3.5 w-3.5 shrink-0 text-blue-500"
          aria-hidden="true"
        />
        {label}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 ${className}`}
    >
      {label}
    </span>
  );
}