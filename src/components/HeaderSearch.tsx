"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function HeaderSearchInner() {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [query, setQuery] = useState("");
  const [showOnHome, setShowOnHome] = useState(false);

  useEffect(() => {
    if (!isHome) return;

    const handleScroll = () => {
      setShowOnHome(window.scrollY > 320);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome]);

  const hidden = isHome && !showOnHome;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/");
      return;
    }
    router.push(`/?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-hidden={hidden}
      className={`hidden max-w-sm flex-1 transition-opacity duration-200 sm:block ${
        hidden ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          tabIndex={hidden ? -1 : 0}
          aria-label="授業名・教員名で検索"
          placeholder="授業名・教員名で検索（Enter）..."
          className="w-full rounded-full border border-zinc-200 bg-zinc-100/80 py-2 pr-4 pl-10 text-sm text-zinc-800 placeholder-zinc-400 transition-all focus:border-[#8e1728]/50 focus:bg-white focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
        />
      </div>
    </form>
  );
}

export default function HeaderSearch() {
  return (
    <Suspense
      fallback={<div className="hidden h-9 max-w-sm flex-1 sm:block" />}
    >
      <HeaderSearchInner />
    </Suspense>
  );
}