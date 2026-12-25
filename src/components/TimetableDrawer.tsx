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

/** 検索結果カードやランキングカードに置くコンパクトな追加ボタン */
export function TimetableToggleButton({
  course,
}: {
  course: TimetableCourse;
}) {
  const { hasCourse, addOrReplaceCourse, removeCourse } = useTimetable();
  const added = hasCourse(course.id);

  const isValidSlot =
    TIMETABLE_DAYS.includes(course.day as (typeof TIMETABLE_DAYS)[number]) &&
    TIMETABLE_PERIODS.includes(
      course.period as (typeof TIMETABLE_PERIODS)[number],
    );

  if (!isValidSlot) return null;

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

  // 時間割内で検索用に選択している空きコマ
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

  const courseBySlot = new Map(items.map((c) => [`${c.day}-${c.period}`, c]));
  const allEmptySlots = getEmptySlots(items);
  const emptySlotSet = new Set(allEmptySlots);
  // 授業が埋まったコマは自動で選択対象から除外
  const activePickedSlots = pickedSlots.filter((s) => emptySlotSet.has(s));

  const togglePickSlot = (slotKey: string) => {
    setPickedSlots((prev) =>
      prev.includes(slotKey)
        ? prev.filter((s) => s !== slotKey)
        : [...prev, slotKey],
    );
  };

  const handleSelectAllEmpty = () => {
    setPickedSlots(allEmptySlots);
  };

  const handleClearPicked = () => {
    setPickedSlots([]);
  };

  const handleExecuteSearch = () => {
    const targetSlots =
      activePickedSlots.length > 0 ? activePickedSlots : allEmptySlots;

    if (targetSlots.length === 0) {
      toast.error("月〜金・1〜5限に空きコマがありません");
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
        ? activePickedSlots.map((s) => s.replace("-", "")).join("・")
        : `空きコマ全${targetSlots.length}コマ`;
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

  return (
    <>
      {/* スクロール中でも開ける右下の常駐ボタン */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#8e1728]/30 bg-[#8e1728] px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-[#731220] active:scale-95 sm:right-6 sm:bottom-6"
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
          <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
            {/* ヘッダー */}
            <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-5 py-4">
              <div>
                <p className="text-[10px] font-bold tracking-wider text-[#8e1728]">
                  MY TIMETABLE DRAFT
                </p>
                <h2 className="text-base font-bold text-zinc-900">
                  マイ時間割・空きコマ検索（{items.length}コマ登録中）
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearAll();
                      setPickedSlots([]);
                      toast.success("マイ時間割をクリアしました");
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    全クリア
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

            {/* 5×5 時間割グリッド */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {/* 空きコマ選択ガイド＆一括選択ボタン */}
              {onSearchFromTimetable && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#8e1728]/15 bg-[#fdf2f4]/60 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-zinc-700">
                    探したい
                    <strong className="mx-0.5 text-[#8e1728]">空きコマ</strong>
                    をタップして選択できます
                  </span>
                  <div className="flex items-center gap-1.5">
                    {activePickedSlots.length > 0 ? (
                      <button
                        type="button"
                        onClick={handleClearPicked}
                        className="cursor-pointer rounded-md bg-white px-2 py-1 text-[11px] font-bold text-zinc-600 shadow-2xs transition hover:text-[#8e1728]"
                      >
                        選択解除（{activePickedSlots.length}）
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSelectAllEmpty}
                        disabled={allEmptySlots.length === 0}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-bold text-[#8e1728] shadow-2xs transition hover:bg-[#8e1728] hover:text-white disabled:opacity-40"
                      >
                        <CheckSquare className="h-3 w-3" />
                        空きコマ全選択
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-[2.2rem_repeat(5,minmax(0,1fr))] gap-1.5 text-center">
                <div />
                {TIMETABLE_DAYS.map((day) => (
                  <div
                    key={day}
                    className="py-1 text-xs font-bold text-zinc-500"
                  >
                    {day}
                  </div>
                ))}

                {TIMETABLE_PERIODS.map((period) => (
                  <div key={period} className="contents">
                    <div className="flex items-center justify-center text-xs font-bold text-zinc-400 tabular-nums">
                      {period}
                    </div>
                    {TIMETABLE_DAYS.map((day) => {
                      const slotKey = `${day}-${period}`;
                      const course = courseBySlot.get(slotKey);

                      if (!course) {
                        const isPicked = activePickedSlots.includes(slotKey);
                        if (!onSearchFromTimetable) {
                          return (
                            <div
                              key={slotKey}
                              className="flex min-h-20 items-center justify-center rounded-xl border border-dashed border-zinc-200/90 bg-zinc-50/50 text-[10px] text-zinc-300"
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
                            className={`flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border text-[11px] font-bold transition active:scale-95 ${
                              isPicked
                                ? "border-[#8e1728] bg-[#8e1728] text-white shadow-xs"
                                : "border-dashed border-zinc-200/90 bg-zinc-50/60 text-zinc-400 hover:border-[#8e1728]/50 hover:bg-[#fdf2f4]/70 hover:text-[#8e1728]"
                            }`}
                          >
                            {isPicked ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>
                                  {day}
                                  {period} 選択中
                                </span>
                              </>
                            ) : (
                              <>
                                <Search className="h-3 w-3 opacity-60" />
                                <span className="text-[10px] font-semibold">
                                  空き
                                </span>
                              </>
                            )}
                          </button>
                        );
                      }

                      return (
                        <div
                          key={slotKey}
                          className="group relative flex min-h-20 flex-col justify-between rounded-xl border border-[#8e1728]/25 bg-[#fdf2f4]/80 p-2 text-left"
                        >
                          <button
                            type="button"
                            onClick={() => removeCourse(course.id)}
                            aria-label={`${course.name}を削除`}
                            className="absolute top-1 right-1 cursor-pointer rounded-full p-0.5 text-zinc-400 opacity-70 transition hover:bg-white hover:text-rose-600 group-hover:opacity-100"
                          >
                            <X className="h-3 w-3" />
                          </button>
                          <Link
                            href={`/class-detail/${course.id}`}
                            onClick={() => setOpen(false)}
                            className="line-clamp-3 pr-3 text-[11px] leading-snug font-bold text-zinc-900 hover:text-[#8e1728]"
                          >
                            {course.name}
                          </Link>
                          <p className="mt-1 truncate text-[10px] text-zinc-500">
                            {course.teacher}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-zinc-400">
                ※各授業カードの「＋時間割に追加」から仮配置できます（ブラウザに自動保存）。同じコマに追加すると入れ替わります。
              </p>
            </div>

            {/* 下部：空きコマ条件指定＆検索パネル */}
            {onSearchFromTimetable && (
              <div className="space-y-3 border-t border-zinc-200/80 bg-zinc-50/90 px-4 py-4 sm:px-5">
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
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-semibold text-zinc-800 focus:border-[#8e1728]/50 focus:outline-none"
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
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-semibold text-zinc-800 focus:border-[#8e1728]/50 focus:outline-none"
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
                  disabled={allEmptySlots.length === 0}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8e1728] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220] active:scale-[0.99] disabled:opacity-50"
                >
                  <Search className="h-4 w-4" />
                  {activePickedSlots.length > 0
                    ? `選んだ ${activePickedSlots.length}コマ（${activePickedSlots
                        .slice(0, 3)
                        .map((s) => s.replace("-", ""))
                        .join("・")}${activePickedSlots.length > 3 ? "…" : ""}）で検索する`
                    : `すべての空きコマ（${allEmptySlots.length}コマ）で検索する`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}