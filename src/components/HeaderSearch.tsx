"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function HeaderSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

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
    <form onSubmit={handleSubmit} className="hidden max-w-sm flex-1 sm:block">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="授業名・教員名で検索（Enter）..."
          className="w-full rounded-full border border-zinc-200 bg-zinc-100/80 py-2 pr-4 pl-10 text-sm text-zinc-800 placeholder-zinc-400 transition-all focus:border-[#8e1728]/50 focus:bg-white focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
        />
      </div>
    </form>
  );
}