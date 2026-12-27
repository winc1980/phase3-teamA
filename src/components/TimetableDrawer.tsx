"use client";

import {
  CalendarDays,
  Check,
  CheckSquare,
  FileCheck2,
  Flame,
  Laptop,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { SearchFilters } from "@/components/SearchSection";
import {
  getEmptySlots,
  isGridSlot,
  ONDEMAND_SLOT_KEY,
  TIMETABLE_DAYS,
  TIMETABLE_PERIODS,
  type TimetableCourse,
  useTimetable,
} from "@/lib/timetable-store";

const FACULTY_OPTIONS = [
  { value: "すべて", label: "すべての学部・GEC" },
  { value: "オープン科目", label: "オープン科目（GEC）" },
  { value: "政治経済学部", label: "政治経済学部" },
  { value: "法学部", label: "法学部" },
  { value: "文化構想学部", label: "文化構想学部" },
  { value: "文学部", label: "文学部" },
  { value: "教育学部", label: "教育学部" },
  { value: "商学部", label: "商学部" },
  { value: "基幹理工学部", label: "基幹理工学部" },
  { value: "創造理工学部", label: "創造理工学部" },
  { value: "先進理工学部", label: "先進理工学部" },
  { value: "社会科学部", label: "社会科学部" },
  { value: "人間科学部", label: "人間科学部" },
  { value: "スポーツ科学部", label: "スポーツ科学部" },
  { value: "国際教養学部", label: "国際教養学部" },
] as const;

const SEMESTER_OPTIONS = [
  { value: "すべて", label: "すべての学期・Q" },
  { value: "春学期", label: "春学期" },
  { value: "秋学期", label: "秋学期" },
  { value: "春クォーター", label: "春クォーター（春Q）" },
  { value: "夏クォーター", label: "夏クォーター（夏Q）" },
  { value: "秋クォーター", label: "秋クォーター（秋Q）" },
  { value: "冬クォーター", label: "冬クォーター（冬Q）" },
  { value: "通年", label: "通年" },
] as const;

/** 検索結果カードやランキングカードに置くコンパクトな追加ボタン（オンデマンド・6限・土曜対応） */
export function TimetableToggleButton({
  course,
}: {
  course: TimetableCourse;
}) {
  const { hasCourse, addOrReplaceCourse, removeCourse } = useTimetable();
  const added = hasCourse(course.id);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (added) {
      removeCourse(course.id);
      toast.success(`「${course.name}」をマイ時間割から外しました`);
      return;
    }

    const res = addOrReplaceCourse(course);
    if (res.status === "added") {
      toast.success(
        `${course.day}${course.period}に「${course.name}」を追加しました`,
      );
    } else if (res.status === "added-ondemand") {
      toast.success(
        `オンデマンド・その他枠に「${course.name}」を追加しました`,
      );
    } else if (res.status === "replaced") {
      toast.success(
        `${course.day}${course.period}を「${res.replacedName}」から「${course.name}」に入れ替えました`,
      );
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition active:scale-95 ${
        added
          ? "border-[#8e1728]/35 bg-[#fdf2f4] text-[#8e1728] hover:bg-[#fce7eb]"
          : "border-zinc-200 bg-white text-zinc-600 hover:border-[#8e1728]/40 hover:bg-[#fdf2f4]/60 hover:text-[#8e1728]"
      }`}
    >
      {added ? (
        <>
          <Check className="h-3 w-3" />
          時間割に追加済
        </>
      ) : (
        <>
          <Plus className="h-3 w-3" />
          時間割に追加
        </>
      )}
    </button>
  );
}

type TimetableDrawerProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 時間割画面から条件付きで空きコマ検索を実行するコールバック */
  onSearchFromTimetable?: (filters: SearchFilters) => void;
};

export default function TimetableDrawer({
  open: controlledOpen,
  onOpenChange,
  onSearchFromTimetable,
}: TimetableDrawerProps) {
  const { items, hydrated, removeCourse, clearAll } = useTimetable();
  const [internalOpen, setInternalOpen] = useState(false);

  // スマホ表示時の土曜列トグル（null = 土曜に授業/選択があるときだけ自動表示）
  const [mobileSatOverride, setMobileSatOverride] = useState<boolean | null>(
    null,
  );

  // 時間割内で検索用に選択している空きコマ（ONDEMAND_SLOT_KEY も格納可）
  const [pickedSlots, setPickedSlots] = useState<string[]>([]);
  // ドロワー内の絞り込み条件
  const [faculty, setFaculty] = useState("すべて");
  const [semester, setSemester] = useState("すべて");
  const [rakutan, setRakutan] = useState(false);
  const [interesting, setInteresting] = useState(false);
  const [onDemand, setOnDemand] = useState(false);
  const [noExam, setNoExam] = useState(false);

  const isOpen = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    if (onOpenChange) {
      onOpenChange(next);
    } else {
      setInternalOpen(next);
    }
  };

  const gridCourses = items.filter((c) => isGridSlot(c.day, c.period));
  const ondemandCourses = items.filter((c) => !isGridSlot(c.day, c.period));

  const courseBySlot = new Map(
    gridCourses.map((c) => [`${c.day}-${c.period}`, c]),
  );
  const allEmptySlots = getEmptySlots(items);
  const emptySlotSet = new Set(allEmptySlots);

  // 授業が埋まったコマは自動で選択対象から除外（オンデマンド枠は常に選択可）
  const activePickedSlots = pickedSlots.filter(
    (s) => s === ONDEMAND_SLOT_KEY || emptySlotSet.has(s),
  );
  const isOndemandPicked = activePickedSlots.includes(ONDEMAND_SLOT_KEY);

  const hasSaturdayCourse = gridCourses.some((c) => c.day === "土");
  const hasSaturdayPicked = activePickedSlots.some((s) => s.startsWith("土-"));
  const showSaturdayOnMobile =
    mobileSatOverride ?? (hasSaturdayCourse || hasSaturdayPicked);

  const togglePickSlot = (slotKey: string) => {
    setPickedSlots((prev) =>
      prev.includes(slotKey)
        ? prev.filter((s) => s !== slotKey)
        : [...prev, slotKey],
    );
  };

  const handleSelectAllEmpty = () => {
    setPickedSlots([...allEmptySlots, ONDEMAND_SLOT_KEY]);
  };

  const handleClearPicked = () => {
    setPickedSlots([]);
  };

  const handleExecuteSearch = () => {
    const targetSlots =
      activePickedSlots.length > 0
        ? activePickedSlots
        : [...allEmptySlots, ONDEMAND_SLOT_KEY];

    if (targetSlots.length === 0) {
      toast.error("検索対象のコマがありません");
      return;
    }

    onSearchFromTimetable?.({
      keyword: "",
      faculty,
      semester,
      minStar3: false,
      minHeart3: false,
      rakutan,
      interesting,
      onDemand,
      noExam,
      lottery: false,
      selectedTags: [],
      selectedSlots: targetSlots,
    });

    setOpen(false);

    const slotLabel =
      activePickedSlots.length > 0
        ? activePickedSlots
            .slice(0, 4)
            .map((s) =>
              s === ONDEMAND_SLOT_KEY ? "オンデマンド" : s.replace("-", ""),
            )
            .join("・") + (activePickedSlots.length > 4 ? "…" : "")
        : `空きコマ全${allEmptySlots.length}コマ＋オンデマンド`;
    toast.success(`${slotLabel} で授業を絞り込みました`);
  };

  const quickChips = [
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

  const formatPickedPreview = () => {
    const labels = activePickedSlots
      .slice(0, 3)
      .map((s) =>
        s === ONDEMAND_SLOT_KEY ? "オンデマンド" : s.replace("-", ""),
      );
    return `${labels.join("・")}${activePickedSlots.length > 3 ? "…" : ""}`;
  };

  return (
    <>
      {/* スクロール中でも開ける右下の常駐ボタン（スマホは下部ボトムナビの上に配置） */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-3.5 bottom-20 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#8e1728]/30 bg-[#8e1728] px-3.5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-[#731220] active:scale-95 sm:right-6 sm:bottom-6 sm:px-4"
      >
        <CalendarDays className="h-4 w-4" />
        <span>マイ時間割</span>
        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] tabular-nums">
          {hydrated ? items.length : 0}コマ
        </span>
      </button>

      {/* スライドイン時間割ドロワー */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="マイ時間割（仮組み）"
        >
          <div className="flex h-[100dvh] w-full max-w-2xl flex-col bg-white shadow-2xl">
            {/* ヘッダー */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-zinc-100 px-4 py-3.5 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-[#8e1728]">
                  MY TIMETABLE DRAFT
                </p>
                <h2 className="truncate text-sm font-bold text-zinc-900 sm:text-base">
                  マイ時間割・空きコマ検索（{items.length}科目）
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearAll();
                      setPickedSlots([]);
                      toast.success("マイ時間割をクリアしました");
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600 sm:px-2.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">全クリア</span>
                    <span className="sm:hidden">クリア</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="閉じる"
                  className="cursor-pointer rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* 時間割グリッド ＋ オンデマンド枠 */}
            <div className="flex-1 space-y-3.5 overflow-y-auto p-3.5 sm:space-y-4 sm:p-5">
              {/* 空きコマ選択ガイド＆操作バー */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#8e1728]/15 bg-[#fdf2f4]/60 px-3 py-2 text-xs sm:px-3.5 sm:py-2.5">
                {onSearchFromTimetable ? (
                  <span className="text-[11px] font-semibold text-zinc-700 sm:text-xs">
                    探したい
                    <strong className="mx-0.5 text-[#8e1728]">空きコマ</strong>
                    をタップして選択
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-zinc-700 sm:text-xs">
                    時間割プレビュー
                  </span>
                )}

                <div className="flex items-center gap-1.5">
                  {/* スマホ専用：土曜列の表示切替（月〜金を広く使うため） */}
                  <button
                    type="button"
                    onClick={() => setMobileSatOverride(!showSaturdayOnMobile)}
                    aria-pressed={showSaturdayOnMobile}
                    className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-bold transition sm:hidden ${
                      showSaturdayOnMobile
                        ? "border-[#8e1728] bg-[#8e1728] text-white"
                        : "border-zinc-200 bg-white text-zinc-600"
                    }`}
                  >
                    {showSaturdayOnMobile ? "土曜を隠す" : "＋土曜を表示"}
                  </button>

                  {onSearchFromTimetable &&
                    (activePickedSlots.length > 0 ? (
                      <button
                        type="button"
                        onClick={handleClearPicked}
                        className="cursor-pointer rounded-md bg-white px-2 py-1 text-[11px] font-bold text-zinc-600 shadow-2xs transition hover:text-[#8e1728]"
                      >
                        解除（{activePickedSlots.length}）
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSelectAllEmpty}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-bold text-[#8e1728] shadow-2xs transition hover:bg-[#8e1728] hover:text-white"
                      >
                        <CheckSquare className="h-3 w-3" />
                        空き全選択
                      </button>
                    ))}
                </div>
              </div>

              {/* 時間割グリッド（スマホはデフォルト月〜金5列・切替で6列／PCは常時月〜土6列） */}
              <div
                className={`grid gap-1 text-center sm:gap-1.5 ${
                  showSaturdayOnMobile
                    ? "grid-cols-[1.5rem_repeat(6,minmax(0,1fr))] sm:grid-cols-[1.8rem_repeat(6,minmax(0,1fr))]"
                    : "grid-cols-[1.5rem_repeat(5,minmax(0,1fr))] sm:grid-cols-[1.8rem_repeat(6,minmax(0,1fr))]"
                }`}
              >
                <div />
                {TIMETABLE_DAYS.map((day) => {
                  const hideOnMobile = day === "土" && !showSaturdayOnMobile;
                  return (
                    <div
                      key={day}
                      className={`py-1 text-xs font-bold ${
                        day === "土" ? "text-[#8e1728]/80" : "text-zinc-500"
                      } ${hideOnMobile ? "hidden sm:block" : ""}`}
                    >
                      {day}
                    </div>
                  );
                })}

                {TIMETABLE_PERIODS.map((period) => (
                  <div key={period} className="contents">
                    <div className="flex items-center justify-center text-xs font-bold text-zinc-400 tabular-nums">
                      {period}
                    </div>
                    {TIMETABLE_DAYS.map((day) => {
                      const slotKey = `${day}-${period}`;
                      const course = courseBySlot.get(slotKey);
                      const hideOnMobile =
                        day === "土" && !showSaturdayOnMobile;
                      const visibilityClass = hideOnMobile
                        ? "hidden sm:flex"
                        : "flex";

                      if (!course) {
                        const isPicked = activePickedSlots.includes(slotKey);
                        if (!onSearchFromTimetable) {
                          return (
                            <div
                              key={slotKey}
                              className={`${visibilityClass} min-h-14 items-center justify-center rounded-xl border border-dashed border-zinc-200/90 bg-zinc-50/50 text-[10px] text-zinc-300 sm:min-h-16`}
                            >
                              空き
                            </div>
                          );
                        }

                        return (
                          <button
                            key={slotKey}
                            type="button"
                            onClick={() => togglePickSlot(slotKey)}
                            aria-pressed={isPicked}
                            aria-label={`${day}曜${period}限の空きコマを${isPicked ? "解除" : "選択"}`}
                            className={`${visibilityClass} min-h-14 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border text-[10px] font-bold transition active:scale-95 sm:min-h-16 ${
                              isPicked
                                ? "border-[#8e1728] bg-[#8e1728] text-white shadow-xs"
                                : "border-dashed border-zinc-200/90 bg-zinc-50/60 text-zinc-400 hover:border-[#8e1728]/50 hover:bg-[#fdf2f4]/70 hover:text-[#8e1728]"
                            }`}
                          >
                            {isPicked ? (
                              <>
                                <Check className="h-3 w-3" />
                                <span>
                                  {day}
                                  {period}
                                </span>
                              </>
                            ) : (
                              <>
                                <Search className="h-2.5 w-2.5 opacity-60" />
                                <span className="font-semibold">空き</span>
                              </>
                            )}
                          </button>
                        );
                      }

                      return (
                        <div
                          key={slotKey}
                          className={`${visibilityClass} group relative min-h-14 flex-col justify-between rounded-xl border border-[#8e1728]/25 bg-[#fdf2f4]/80 p-1.5 text-left sm:min-h-16`}
                        >
                          <button
                            type="button"
                            onClick={() => removeCourse(course.id)}
                            aria-label={`${course.name}を削除`}
                            className="absolute top-0.5 right-0.5 cursor-pointer rounded-full p-0.5 text-zinc-400 opacity-80 transition hover:bg-white hover:text-rose-600 sm:top-1 sm:right-1 sm:opacity-70 sm:group-hover:opacity-100"
                          >
                            <X className="h-3 w-3" />
                          </button>
                          <Link
                            href={`/class-detail/${course.id}`}
                            onClick={() => setOpen(false)}
                            className="line-clamp-2 pr-3 text-[10px] leading-snug font-bold text-zinc-900 hover:text-[#8e1728]"
                          >
                            {course.name}
                          </Link>
                          <p className="mt-0.5 truncate text-[9px] text-zinc-500">
                            {course.teacher}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* オンデマンド・その他（時限なし）仮置き枠 */}
              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3 sm:p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Laptop className="h-3.5 w-3.5 text-[#8e1728]" />
                    <h3 className="text-xs font-bold text-zinc-800">
                      オンデマンド・その他（時限なし）
                    </h3>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-zinc-500 tabular-nums">
                      {ondemandCourses.length}件
                    </span>
                  </div>

                  {onSearchFromTimetable && (
                    <button
                      type="button"
                      onClick={() => togglePickSlot(ONDEMAND_SLOT_KEY)}
                      aria-pressed={isOndemandPicked}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                        isOndemandPicked
                          ? "border-[#8e1728] bg-[#8e1728] text-white shadow-2xs"
                          : "border-zinc-200 bg-white text-zinc-600 hover:border-[#8e1728]/40 hover:text-[#8e1728]"
                      }`}
                    >
                      {isOndemandPicked ? (
                        <>
                          <Check className="h-3 w-3" />
                          検索対象に含める（選択中）
                        </>
                      ) : (
                        <>
                          <Search className="h-3 w-3" />
                          オンデマンドも探す
                        </>
                      )}
                    </button>
                  )}
                </div>

                {ondemandCourses.length === 0 ? (
                  <p className="mt-2 text-[11px] text-zinc-400">
                    フルオンデマンド・集中講義など時限のない授業を「＋時間割に追加」すると、ここに複数並べて仮置きできます。
                  </p>
                ) : (
                  <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ondemandCourses.map((course) => (
                      <li
                        key={course.id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-[#8e1728]/20 bg-white px-3 py-2 text-left"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/class-detail/${course.id}`}
                            onClick={() => setOpen(false)}
                            className="line-clamp-1 text-xs font-bold text-zinc-900 hover:text-[#8e1728]"
                          >
                            {course.name}
                          </Link>
                          <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                            {course.faculty} / {course.teacher}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCourse(course.id)}
                          aria-label={`${course.name}を削除`}
                          className="shrink-0 cursor-pointer rounded-full p-1 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-zinc-400">
                ※各授業カードの「＋時間割に追加」から仮配置できます（ブラウザに自動保存）。同じ通常コマに追加すると入れ替わり、オンデマンド枠は複数追加できます。
              </p>
            </div>

            {/* 下部：空きコマ条件指定＆検索パネル */}
            {onSearchFromTimetable && (
              <div className="shrink-0 space-y-2.5 border-t border-zinc-200/80 bg-zinc-50/95 px-4 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:space-y-3 sm:px-5 sm:py-4">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="timetable-faculty-select"
                      className="mb-1 block text-[11px] font-bold text-zinc-500"
                    >
                      学部・設置箇所
                    </label>
                    <select
                      id="timetable-faculty-select"
                      value={faculty}
                      onChange={(e) => setFaculty(e.target.value)}
                      className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-2 text-base font-semibold text-zinc-800 focus:border-[#8e1728]/50 focus:outline-none sm:h-9 sm:px-2.5 sm:text-xs"
                    >
                      {FACULTY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="timetable-semester-select"
                      className="mb-1 block text-[11px] font-bold text-zinc-500"
                    >
                      学期・クォーター
                    </label>
                    <select
                      id="timetable-semester-select"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-2 text-base font-semibold text-zinc-800 focus:border-[#8e1728]/50 focus:outline-none sm:h-9 sm:px-2.5 sm:text-xs"
                    >
                      {SEMESTER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* クイック条件チップ */}
                <div className="flex flex-wrap gap-1.5">
                  {quickChips.map((chip) => {
                    const Icon = chip.icon;
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={chip.toggle}
                        aria-pressed={chip.active}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                          chip.active
                            ? "border-[#8e1728] bg-[#8e1728] text-white shadow-2xs"
                            : "border-zinc-200 bg-white text-zinc-600 hover:border-[#8e1728]/40 hover:text-[#8e1728]"
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        {chip.label}
                      </button>
                    );
                  })}
                </div>

                {/* 検索実行ボタン */}
                <button
                  type="button"
                  onClick={handleExecuteSearch}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8e1728] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220] active:scale-[0.99] sm:h-10"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {activePickedSlots.length > 0
                      ? `選んだ ${activePickedSlots.length}枠（${formatPickedPreview()}）で検索`
                      : `すべての空きコマ（${allEmptySlots.length}コマ＋オンデマンド）で検索`}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}