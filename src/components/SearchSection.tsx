"use client";

import {
  ChevronDown,
  FileCheck2,
  Flame,
  Heart,
  Laptop,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Ticket,
} from "lucide-react";
import { useEffect, useState } from "react";
import CourseRequestModal from "@/components/CourseRequestModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const DAYS = ["月", "火", "水", "木", "金"];
const PERIODS = [1, 2, 3, 4, 5];

export type SearchFilters = {
  keyword: string;
  faculty: string;
  minStar3: boolean;
  minHeart3: boolean;
  rakutan: boolean;
  interesting: boolean;
  onDemand: boolean;
  noExam: boolean;
  lottery: boolean;
  selectedSlots: string[];
};

type SearchSectionProps = {
  initialKeyword?: string;
  onSearch: (filters: SearchFilters) => void;
};

export default function SearchSection({
  initialKeyword = "",
  onSearch,
}: SearchSectionProps) {
  const [keyword, setKeyword] = useState(initialKeyword);
  const [faculty, setFaculty] = useState("すべて");
  const [minStar3, setMinStar3] = useState(false);
  const [minHeart3, setMinHeart3] = useState(false);
  const [rakutan, setRakutan] = useState(false);
  const [interesting, setInteresting] = useState(false);
  const [onDemand, setOnDemand] = useState(false);
  const [noExam, setNoExam] = useState(false);
  const [lottery, setLottery] = useState(false);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);

  useEffect(() => {
    setKeyword(initialKeyword);
  }, [initialKeyword]);

  const toggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const handleReset = () => {
    setKeyword("");
    setFaculty("すべて");
    setMinStar3(false);
    setMinHeart3(false);
    setRakutan(false);
    setInteresting(false);
    setOnDemand(false);
    setNoExam(false);
    setLottery(false);
    setSelectedSlots([]);
  };

  const hasAnyFilter =
    keyword.trim() !== "" ||
    faculty !== "すべて" ||
    minStar3 ||
    minHeart3 ||
    rakutan ||
    interesting ||
    onDemand ||
    noExam ||
    lottery ||
    selectedSlots.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      keyword,
      faculty,
      minStar3,
      minHeart3,
      rakutan,
      interesting,
      onDemand,
      noExam,
      lottery,
      selectedSlots,
    });
  };

  const quickFilters = [
    {
      label: "楽単（☆4以上）",
      active: rakutan,
      toggle: () => setRakutan((prev) => !prev),
      icon: Sparkles,
    },
    {
      label: "面白い（♡4以上）",
      active: interesting,
      toggle: () => setInteresting((prev) => !prev),
      icon: Flame,
    },
    {
      label: "フルオンデマンド",
      active: onDemand,
      toggle: () => setOnDemand((prev) => !prev),
      icon: Laptop,
    },
    {
      label: "テストなし",
      active: noExam,
      toggle: () => setNoExam((prev) => !prev),
      icon: FileCheck2,
    },
    {
      label: "抽選あり",
      active: lottery,
      toggle: () => setLottery((prev) => !prev),
      icon: Ticket,
    },
    {
      label: "☆3以上",
      active: minStar3,
      toggle: () => setMinStar3((prev) => !prev),
      icon: Star,
    },
    {
      label: "♡3以上",
      active: minHeart3,
      toggle: () => setMinHeart3((prev) => !prev),
      icon: Heart,
    },
  ];

  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
      <div className="border-b border-zinc-100 bg-gradient-to-r from-[#8e1728]/[0.05] via-white to-white px-5 py-5 sm:px-7">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#8e1728]">
              COURSE SEARCH
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
              早稲田の授業を、リアルな口コミから探す
            </h1>
          </div>
          {hasAnyFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              条件をリセット
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-zinc-400" />
            <input
              id="keyword-search"
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="授業名・先生の名前・タグで検索（例：線形代数、過去問あり...）"
              aria-label="キーワード検索"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pr-4 pl-11 text-sm text-zinc-900 placeholder-zinc-400 transition-all focus:border-[#8e1728]/50 focus:bg-white focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
            />
          </div>
          <Button
            type="submit"
            className="h-11 shrink-0 rounded-xl px-6 text-sm font-bold shadow-xs"
          >
            <Search className="mr-1.5 h-4 w-4" />
            検索する
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="department-select"
              className="mb-1.5 block text-xs font-semibold text-zinc-500"
            >
              学部
            </label>
            <select
              id="department-select"
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-800 transition-all focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
            >
              <option value="すべて">すべての学部</option>
              <option value="政治経済学部">政治経済学部</option>
              <option value="法学部">法学部</option>
              <option value="商学部">商学部</option>
              <option value="基幹理工学部">基幹理工学部</option>
              <option value="創造理工学部">創造理工学部</option>
              <option value="先進理工学部">先進理工学部</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="category-select"
              className="mb-1.5 block text-xs font-semibold text-zinc-500"
            >
              科目群
            </label>
            <select
              id="category-select"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-800 transition-all focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
            >
              <option>すべての科目群</option>
              <option>基礎科目</option>
              <option>専門必修科目</option>
              <option>専門選択科目</option>
              <option>一般教養</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {quickFilters.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.toggle}
                aria-pressed={item.active}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.98] ${
                  item.active
                    ? "border-[#8e1728] bg-[#8e1728] text-white shadow-xs"
                    : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <details className="group rounded-xl border border-zinc-200/80 bg-zinc-50/50">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-xs font-bold text-zinc-700 transition-colors hover:text-zinc-900 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
              <span>詳細検索（曜日・時限・キャンパス）</span>
              {selectedSlots.length > 0 && (
                <Badge className="h-5 rounded-full bg-[#8e1728] px-2 text-[11px] font-bold text-white">
                  {selectedSlots.length}コマ選択中
                </Badge>
              )}
            </span>
            <ChevronDown className="h-4 w-4 text-zinc-400 transition-transform duration-200 group-open:rotate-180" />
          </summary>

          <div className="border-t border-zinc-200/70 bg-white p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-700">
                    曜日・時限
                  </span>
                  {selectedSlots.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedSlots([])}
                      className="cursor-pointer text-xs font-medium text-[#8e1728] hover:underline"
                    >
                      選択をクリア
                    </button>
                  )}
                </div>

                <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3">
                  <div className="grid grid-cols-6 gap-1.5 text-center text-xs">
                    <div />
                    {DAYS.map((day) => (
                      <div
                        key={day}
                        className="py-1 font-semibold text-zinc-500"
                      >
                        {day}
                      </div>
                    ))}

                    {PERIODS.map((period) => (
                      <div key={period} className="contents">
                        <div className="flex items-center justify-end pr-2 font-medium text-zinc-400">
                          {period}限
                        </div>
                        {DAYS.map((day) => {
                          const slotKey = `${day}-${period}`;
                          const isSelected = selectedSlots.includes(slotKey);
                          return (
                            <button
                              key={slotKey}
                              type="button"
                              onClick={() => toggleSlot(slotKey)}
                              aria-label={`${day}曜${period}限`}
                              aria-pressed={isSelected}
                              className={`h-8 cursor-pointer rounded-lg text-xs font-bold transition-all active:scale-95 ${
                                isSelected
                                  ? "bg-[#8e1728] text-white shadow-xs"
                                  : "border border-zinc-200/80 bg-white text-zinc-400 hover:border-[#8e1728]/40 hover:text-zinc-700"
                              }`}
                            >
                              {isSelected ? "✓" : `${day}${period}`}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="campus-select"
                  className="mb-3 block text-xs font-bold text-zinc-700"
                >
                  キャンパス
                </label>
                <select
                  id="campus-select"
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-800 transition-all focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
                >
                  <option>すべてのキャンパス</option>
                  <option>早稲田キャンパス</option>
                  <option>戸山キャンパス</option>
                  <option>西早稲田キャンパス</option>
                  <option>所沢キャンパス</option>
                </select>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                  空いているコマを複数選択すると、その時間帯に開講されている授業だけを絞り込めます。
                </p>
              </div>
            </div>
          </div>
        </details>

        {/* 未登録授業リクエスト導線 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-4">
          <span className="text-xs text-zinc-400">
            探している新設科目や専門科目が見つからない場合
          </span>
          <CourseRequestModal />
        </div>
      </form>
    </section>
  );
}