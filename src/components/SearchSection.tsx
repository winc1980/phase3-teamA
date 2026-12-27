"use client";

import {
  CalendarDays,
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
  Tag,
  Ticket,
  X,
} from "lucide-react";
import { useState } from "react";
import CourseRequestModal from "@/components/CourseRequestModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TAG_CATEGORIES } from "@/data/course-tags";
import {
  getEmptySlots,
  ONDEMAND_SLOT_KEY,
  TIMETABLE_DAYS,
  TIMETABLE_PERIODS,
  useTimetable,
} from "@/lib/timetable-store";

export type SearchFilters = {
  keyword: string;
  faculty: string;
  semester: string;
  minStar3: boolean;
  minHeart3: boolean;
  rakutan: boolean;
  interesting: boolean;
  onDemand: boolean;
  noExam: boolean;
  lottery: boolean;
  selectedTags: string[];
  selectedSlots: string[];
};

type SearchSectionProps = {
  initialKeyword?: string;
  initialFilters?: Partial<SearchFilters>;
  onSearch: (filters: SearchFilters) => void;
  onOpenTimetable?: () => void;
};

export default function SearchSection({
  initialKeyword = "",
  initialFilters,
  onSearch,
  onOpenTimetable,
}: SearchSectionProps) {
  const { items: timetableItems, hydrated: timetableHydrated } = useTimetable();

  const [keyword, setKeyword] = useState(
    initialFilters?.keyword ?? initialKeyword,
  );
  const [faculty, setFaculty] = useState(initialFilters?.faculty ?? "すべて");
  const [semester, setSemester] = useState(
    initialFilters?.semester ?? "すべて",
  );
  const [minStar3, setMinStar3] = useState(initialFilters?.minStar3 ?? false);
  const [minHeart3, setMinHeart3] = useState(
    initialFilters?.minHeart3 ?? false,
  );
  const [rakutan, setRakutan] = useState(initialFilters?.rakutan ?? false);
  const [interesting, setInteresting] = useState(
    initialFilters?.interesting ?? false,
  );
  const [onDemand, setOnDemand] = useState(initialFilters?.onDemand ?? false);
  const [noExam, setNoExam] = useState(initialFilters?.noExam ?? false);
  const [lottery, setLottery] = useState(initialFilters?.lottery ?? false);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialFilters?.selectedTags ?? [],
  );
  const [selectedSlots, setSelectedSlots] = useState<string[]>(
    initialFilters?.selectedSlots ?? [],
  );

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const toggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const handleApplyEmptySlots = () => {
    setSelectedSlots([...getEmptySlots(timetableItems), ONDEMAND_SLOT_KEY]);
  };

  const handleReset = () => {
    setKeyword("");
    setFaculty("すべて");
    setSemester("すべて");
    setMinStar3(false);
    setMinHeart3(false);
    setRakutan(false);
    setInteresting(false);
    setOnDemand(false);
    setNoExam(false);
    setLottery(false);
    setSelectedTags([]);
    setSelectedSlots([]);
  };

  const detailActiveCount =
    selectedTags.length +
    selectedSlots.length +
    Number(lottery) +
    Number(minStar3) +
    Number(minHeart3);

  const hasAnyFilter =
    keyword.trim() !== "" ||
    faculty !== "すべて" ||
    semester !== "すべて" ||
    rakutan ||
    interesting ||
    onDemand ||
    noExam ||
    detailActiveCount > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      keyword,
      faculty,
      semester,
      minStar3,
      minHeart3,
      rakutan,
      interesting,
      onDemand,
      noExam,
      lottery,
      selectedTags,
      selectedSlots,
    });
  };

  const primaryFilters = [
    {
      label: "楽単（☆4+）",
      active: rakutan,
      toggle: () => setRakutan((prev) => !prev),
      icon: Sparkles,
    },
    {
      label: "面白い（♡4+）",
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
  ];

  const extraFilters = [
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

  const isOndemandSelected = selectedSlots.includes(ONDEMAND_SLOT_KEY);

  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
      <div className="border-b border-zinc-100 bg-linear-to-r from-[#8e1728]/5 via-white to-white px-4 py-4 sm:px-7 sm:py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-[#8e1728] sm:text-xs">
              COURSE SEARCH
            </p>
            <h1 className="mt-1 text-lg font-bold tracking-tight text-zinc-900 sm:text-2xl">
              早稲田の授業を、リアルな口コミから探す
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasAnyFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                条件をリセット
              </button>
            )}

            {/* ファーストビューですぐ見つかるマイ時間割ボタン */}
            {onOpenTimetable && (
              <button
                type="button"
                onClick={onOpenTimetable}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#8e1728]/30 bg-[#fdf2f4] px-3.5 py-2 text-xs font-bold text-[#8e1728] shadow-2xs transition hover:bg-[#8e1728] hover:text-white active:scale-[0.98] sm:w-auto"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span>マイ時間割・空きコマ検索</span>
                <span className="rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-extrabold text-[#8e1728] tabular-nums">
                  {timetableHydrated ? timetableItems.length : 0}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-7">
        {/* キーワード入力＋検索ボタン（スマホは text-base で自動ズーム防止） */}
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-zinc-400 sm:left-4" />
            <input
              id="keyword-search"
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="授業名・先生名・タグで検索..."
              aria-label="キーワード検索"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pr-4 pl-10 text-base text-zinc-900 placeholder-zinc-400 transition-all focus:border-[#8e1728]/50 focus:bg-white focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none sm:pl-11 sm:text-sm"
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

        {/* 学部（GEC含む）・学期／クォーター */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="department-select"
              className="mb-1.5 block text-xs font-semibold text-zinc-500"
            >
              学部・設置箇所（GEC含む）
            </label>
            <select
              id="department-select"
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-base text-zinc-800 transition-all focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none sm:h-10 sm:text-sm"
            >
              <option value="すべて">すべての学部・GEC</option>
              <option value="オープン科目">オープン科目（GEC）</option>
              <option value="政治経済学部">政治経済学部</option>
              <option value="法学部">法学部</option>
              <option value="文化構想学部">文化構想学部</option>
              <option value="文学部">文学部</option>
              <option value="教育学部">教育学部</option>
              <option value="商学部">商学部</option>
              <option value="基幹理工学部">基幹理工学部</option>
              <option value="創造理工学部">創造理工学部</option>
              <option value="先進理工学部">先進理工学部</option>
              <option value="社会科学部">社会科学部</option>
              <option value="人間科学部">人間科学部</option>
              <option value="スポーツ科学部">スポーツ科学部</option>
              <option value="国際教養学部">国際教養学部</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="semester-select"
              className="mb-1.5 block text-xs font-semibold text-zinc-500"
            >
              学期・クォーター
            </label>
            <select
              id="semester-select"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-base text-zinc-800 transition-all focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none sm:h-10 sm:text-sm"
            >
              <option value="すべて">すべての学期・クォーター</option>
              <option value="春学期">春学期</option>
              <option value="秋学期">秋学期</option>
              <option value="春クォーター">春クォーター（春Q）</option>
              <option value="夏クォーター">夏クォーター（夏Q）</option>
              <option value="秋クォーター">秋クォーター（秋Q）</option>
              <option value="冬クォーター">冬クォーター（冬Q）</option>
              <option value="通年">通年</option>
            </select>
          </div>
        </div>

        {/* 前面クイックフィルター（4つに厳選） */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {primaryFilters.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.toggle}
                aria-pressed={item.active}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all active:scale-[0.98] sm:px-3.5 ${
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

        {/* 選択中の曜日・時限チップ（時間割から選んだコマも可視化） */}
        {selectedSlots.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-zinc-50 px-3 py-2">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-bold text-zinc-600">
              <CalendarDays className="h-3 w-3 text-[#8e1728]" />
              指定枠（{selectedSlots.length}）:
            </span>
            {selectedSlots.slice(0, 8).map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => toggleSlot(slot)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#8e1728]/30 bg-white px-2 py-0.5 text-[11px] font-bold text-[#8e1728] transition hover:bg-[#fdf2f4]"
              >
                {slot === ONDEMAND_SLOT_KEY
                  ? "オンデマンド・時限なし"
                  : slot.replace("-", "")}
                <X className="h-2.5 w-2.5" />
              </button>
            ))}
            {selectedSlots.length > 8 && (
              <span className="text-[11px] font-bold text-zinc-400">
                +{selectedSlots.length - 8}枠
              </span>
            )}
            <button
              type="button"
              onClick={() => setSelectedSlots([])}
              className="ml-auto cursor-pointer text-[11px] font-semibold text-zinc-400 hover:text-zinc-700"
            >
              コマ解除
            </button>
          </div>
        )}

        {/* 詳細検索で選んだタグチップ */}
        {selectedTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#fdf2f4]/70 px-3 py-2">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#8e1728]">
              <Tag className="h-3 w-3" />
              選択中タグ:
            </span>
            {selectedTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#8e1728] px-2.5 py-0.5 text-[11px] font-semibold text-white transition hover:bg-[#731220]"
              >
                #{tag}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}

        {/* 詳細検索 */}
        <details className="group rounded-xl border border-zinc-200/80 bg-zinc-50/50">
          <summary className="flex cursor-pointer list-none items-center justify-between px-3.5 py-3 text-xs font-bold text-zinc-700 transition-colors hover:text-zinc-900 sm:px-4 [&::-webkit-details-marker]:hidden">
            <span className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
              <span>詳細検索（タグ・倍率・曜日時限）</span>
              {detailActiveCount > 0 && (
                <Badge className="h-5 rounded-full bg-[#8e1728] px-2 text-[11px] font-bold text-white">
                  {detailActiveCount}件設定中
                </Badge>
              )}
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-open:rotate-180" />
          </summary>

          <div className="space-y-6 border-t border-zinc-200/70 bg-white p-3.5 sm:p-5">
            {/* カテゴリ別タグ絞り込み */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-800">
                  <Tag className="h-3.5 w-3.5 text-[#8e1728]" />
                  特徴タグで絞り込む（複数選択可）
                </span>
                {selectedTags.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedTags([])}
                    className="cursor-pointer text-xs font-medium text-[#8e1728] hover:underline"
                  >
                    タグをクリア
                  </button>
                )}
              </div>

              <div className="space-y-3 rounded-xl border border-zinc-200/70 bg-zinc-50/50 p-3 sm:p-3.5">
                {TAG_CATEGORIES.map((category) => (
                  <div key={category.label} className="space-y-1.5">
                    <p className="text-[11px] font-bold text-zinc-400">
                      {category.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {category.tags.map((tag) => {
                        const active = selectedTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleTag(tag)}
                            aria-pressed={active}
                            className={`cursor-pointer rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-all active:scale-95 sm:py-1 ${
                              active
                                ? "border-[#8e1728] bg-[#8e1728] text-white shadow-2xs"
                                : "border-zinc-200 bg-white text-zinc-600 hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
                            }`}
                          >
                            #{tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 追加条件 */}
            <div>
              <p className="mb-2 text-xs font-bold text-zinc-800">
                評価・抽選条件
              </p>
              <div className="flex flex-wrap gap-2">
                {extraFilters.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.toggle}
                      aria-pressed={item.active}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all active:scale-[0.98] ${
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
            </div>

            {/* 曜日時限（月〜土・1〜6限＋オンデマンド）・キャンパス */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-zinc-800">
                    曜日・時限（土曜・6限・オンデマンド）
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleApplyEmptySlots}
                      className="cursor-pointer rounded-md bg-[#fdf2f4] px-2 py-1 text-[11px] font-bold text-[#8e1728] transition hover:bg-[#8e1728] hover:text-white sm:py-0.5"
                    >
                      空きコマを一括選択
                    </button>
                    {selectedSlots.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedSlots([])}
                        className="cursor-pointer text-xs font-medium text-zinc-500 hover:text-zinc-900 hover:underline"
                      >
                        クリア
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-2 sm:p-3">
                  <div className="grid grid-cols-[1.8rem_repeat(6,minmax(0,1fr))] gap-1 text-center text-xs sm:grid-cols-7 sm:gap-1.5">
                    <div />
                    {TIMETABLE_DAYS.map((day) => (
                      <div
                        key={day}
                        className={`py-1 font-semibold ${
                          day === "土" ? "text-[#8e1728]/80" : "text-zinc-500"
                        }`}
                      >
                        {day}
                      </div>
                    ))}

                    {TIMETABLE_PERIODS.map((period) => (
                      <div key={period} className="contents">
                        <div className="flex items-center justify-end pr-1 text-[11px] font-medium text-zinc-400 sm:pr-1.5 sm:text-xs">
                          {period}限
                        </div>
                        {TIMETABLE_DAYS.map((day) => {
                          const slotKey = `${day}-${period}`;
                          const isSelected = selectedSlots.includes(slotKey);
                          return (
                            <button
                              key={slotKey}
                              type="button"
                              onClick={() => toggleSlot(slotKey)}
                              aria-label={`${day}曜${period}限`}
                              aria-pressed={isSelected}
                              className={`h-8 cursor-pointer rounded-lg text-[10px] font-bold transition-all active:scale-95 sm:text-[11px] ${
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

                  {/* オンデマンド・時限なし選択ボタン */}
                  <button
                    type="button"
                    onClick={() => toggleSlot(ONDEMAND_SLOT_KEY)}
                    aria-pressed={isOndemandSelected}
                    className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-bold transition active:scale-[0.99] ${
                      isOndemandSelected
                        ? "border-[#8e1728] bg-[#8e1728] text-white shadow-xs"
                        : "border-zinc-200/80 bg-white text-zinc-600 hover:border-[#8e1728]/40 hover:bg-[#fdf2f4]/60 hover:text-[#8e1728]"
                    }`}
                  >
                    <Laptop className="h-3.5 w-3.5" />
                    <span>
                      {isOndemandSelected
                        ? "✓ オンデマンド・その他（時限なし）を選択中"
                        : "オンデマンド・その他（時限なし）も含める"}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="campus-select"
                  className="mb-3 block text-xs font-bold text-zinc-800"
                >
                  キャンパス
                </label>
                <select
                  id="campus-select"
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-base text-zinc-800 transition-all focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none sm:h-10 sm:text-sm"
                >
                  <option>すべてのキャンパス</option>
                  <option>早稲田キャンパス</option>
                  <option>戸山キャンパス</option>
                  <option>西早稲田キャンパス</option>
                  <option>所沢キャンパス</option>
                </select>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
                  空いているコマ（月〜土・1〜6限）やオンデマンド枠を複数選択すると、その条件に当てはまる授業だけをまとめて絞り込めます。
                </p>
              </div>
            </div>

            {/* 詳細検索パネル下部のアクションバー */}
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-100 pt-4">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 text-xs font-bold text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900 sm:flex-none"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                条件をクリア
              </button>
              <Button
                type="submit"
                className="h-10 flex-[2] rounded-xl px-5 text-xs font-bold shadow-xs sm:flex-none"
              >
                <Search className="mr-1.5 h-3.5 w-3.5" />
                この条件で検索する
              </Button>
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