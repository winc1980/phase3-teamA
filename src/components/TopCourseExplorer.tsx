"use client";

import {
  ChevronRight,
  Clock,
  MessageSquareText,
  SearchX,
  Sparkles,
  Ticket,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Crowns } from "@/components/crowns";
import { Hearts } from "@/components/hearts";
import RankingSection from "@/components/RankingSection";
import RegistrationCountdownBar from "@/components/RegistrationCountdownBar";
import SearchSection, { type SearchFilters } from "@/components/SearchSection";
import { SemesterBadge } from "@/components/SemesterBadge";
import { Stars } from "@/components/stars";
import TimetableDrawer, {
  TimetableToggleButton,
} from "@/components/TimetableDrawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getLotteryBadgeFromReviews,
  type LotteryBadge,
} from "@/data/course-tags";
import {
  averageEasy,
  averageGradeScore,
  averageInteresting,
  type Course,
} from "@/data/dummy";
import { isGridSlot, ONDEMAND_SLOT_KEY } from "@/lib/timetable-store";

function buildKeywordFilters(keyword: string): SearchFilters {
  return {
    keyword,
    faculty: "すべて",
    semester: "すべて",
    minStar3: false,
    minHeart3: false,
    rakutan: false,
    interesting: false,
    onDemand: false,
    noExam: false,
    lottery: false,
    selectedTags: [],
    selectedSlots: [],
  };
}

function getReviewTags(course: Course): string[] {
  const counts: Record<string, number> = {};
  for (const r of course.reviews) {
    if ("tags" in r && Array.isArray(r.tags)) {
      for (const tag of r.tags) {
        if (typeof tag === "string") {
          counts[tag] = (counts[tag] ?? 0) + 1;
        }
      }
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([tag]) => tag);
}

function hasAnyKeywordInReviews(course: Course, keywords: string[]): boolean {
  const tags = getReviewTags(course);
  return keywords.some(
    (kw) =>
      tags.some((t) => t.includes(kw)) ||
      course.reviews.some((r) => r.text.includes(kw)),
  );
}

function getCourseSemester(course: Course): string {
  if ("semester" in course && typeof course.semester === "string") {
    return course.semester;
  }
  return "";
}

function matchesSemesterFilter(
  courseSemester: string,
  filterSemester: string,
): boolean {
  if (filterSemester === "すべて") return true;
  if (!courseSemester) return false;

  const shortMap: Record<string, string[]> = {
    春学期: ["春学期"],
    秋学期: ["秋学期"],
    春クォーター: ["春クォーター", "春Q"],
    夏クォーター: ["夏クォーター", "夏Q"],
    秋クォーター: ["秋クォーター", "秋Q"],
    冬クォーター: ["冬クォーター", "冬Q"],
    通年: ["通年"],
  };

  const candidates = shortMap[filterSemester] ?? [filterSemester];
  return candidates.some((c) => courseSemester.includes(c));
}

function lotteryBadgeStyle(tone: LotteryBadge["tone"]): string {
  if (tone === "high") {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  if (tone === "low") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  return "border-amber-200 bg-amber-50 text-amber-800";
}

function formatCourseTimeLabel(day: string, period: number): string {
  if (isGridSlot(day, period)) {
    return `${day}曜${period}限`;
  }
  return day ? `${day}（時限なし）` : "オンデマンド・無時限";
}

export default function TopCourseExplorer({
  initialCourses,
  initialKeyword = "",
}: {
  initialCourses: Course[];
  initialKeyword?: string;
}) {
  const [filters, setFilters] = useState<SearchFilters | null>(
    initialKeyword ? buildKeywordFilters(initialKeyword) : null,
  );
  const [timetableOpen, setTimetableOpen] = useState(false);
  const [emptySlotMode, setEmptySlotMode] = useState(false);
  const [searchFormKey, setSearchFormKey] = useState(0);

  const handleSearchFromTimetable = (nextFilters: SearchFilters) => {
    setEmptySlotMode(true);
    setFilters(nextFilters);
    setSearchFormKey((prev) => prev + 1);
  };

  const handleClearFilters = () => {
    setEmptySlotMode(false);
    setFilters(null);
    setSearchFormKey((prev) => prev + 1);
  };

  const filteredCourses = filters
    ? initialCourses.filter((course) => {
        const easyAvg = averageEasy(course);
        const interestingAvg = averageInteresting(course);
        const courseTags = getReviewTags(course);
        const courseSemester = getCourseSemester(course);

        const kw = filters.keyword.trim().toLowerCase();
        const matchesKeyword =
          kw === "" ||
          course.name.toLowerCase().includes(kw) ||
          course.teacher.toLowerCase().includes(kw) ||
          course.faculty.toLowerCase().includes(kw) ||
          courseTags.some((t) => t.toLowerCase().includes(kw)) ||
          course.reviews.some((r) => r.text.toLowerCase().includes(kw));

        const matchesFaculty =
          filters.faculty === "すべて" ||
          (filters.faculty === "オープン科目"
            ? course.faculty.includes("オープン") ||
              course.faculty.toUpperCase().includes("GEC")
            : filters.faculty.startsWith(course.faculty) ||
              course.faculty.startsWith(filters.faculty));

        const matchesSemester = matchesSemesterFilter(
          courseSemester,
          filters.semester,
        );

        const matchesStar3 = !filters.minStar3 || easyAvg >= 3;
        const matchesHeart3 = !filters.minHeart3 || interestingAvg >= 3;
        const matchesRakutan = !filters.rakutan || easyAvg >= 4;
        const matchesInteresting = !filters.interesting || interestingAvg >= 4;

        const matchesOnDemand =
          !filters.onDemand ||
          hasAnyKeywordInReviews(course, ["フルオンデマンド", "オンデマンド"]) ||
          !isGridSlot(course.day, course.period);
        const matchesNoExam =
          !filters.noExam ||
          hasAnyKeywordInReviews(course, ["テストなし", "レポート中心"]);
        const matchesLottery =
          !filters.lottery ||
          hasAnyKeywordInReviews(course, ["抽選", "倍率高", "倍率ふつう"]);

        const matchesSelectedTags =
          filters.selectedTags.length === 0 ||
          filters.selectedTags.every((tag) => courseTags.includes(tag));

        const courseHasGridSlot = isGridSlot(course.day, course.period);
        const courseSlot = `${course.day}-${course.period}`;
        const matchesOndemandSlot =
          filters.selectedSlots.includes(ONDEMAND_SLOT_KEY) &&
          (!courseHasGridSlot ||
            hasAnyKeywordInReviews(course, ["フルオンデマンド", "オンデマンド"]));
        const matchesSlot =
          filters.selectedSlots.length === 0 ||
          (courseHasGridSlot && filters.selectedSlots.includes(courseSlot)) ||
          matchesOndemandSlot;

        return (
          matchesKeyword &&
          matchesFaculty &&
          matchesSemester &&
          matchesStar3 &&
          matchesHeart3 &&
          matchesRakutan &&
          matchesInteresting &&
          matchesOnDemand &&
          matchesNoExam &&
          matchesLottery &&
          matchesSelectedTags &&
          matchesSlot
        );
      })
    : [];

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* 1〜3次科目登録カウントダウン（1行スリムバー） */}
      <RegistrationCountdownBar />

      <SearchSection
        key={searchFormKey}
        initialKeyword={initialKeyword}
        initialFilters={filters ?? undefined}
        onOpenTimetable={() => setTimetableOpen(true)}
        onSearch={(newFilters) => {
          setEmptySlotMode(false);
          setFilters(newFilters);
        }}
      />

      {filters ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold tracking-tight text-zinc-900 sm:text-lg">
                検索結果
              </h2>
              <Badge
                variant="secondary"
                className="rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums"
              >
                {filteredCourses.length}件
              </Badge>
              {emptySlotMode && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#fdf2f4] px-2.5 py-0.5 text-[11px] font-bold text-[#8e1728]">
                  <Sparkles className="h-3 w-3 shrink-0" />
                  マイ時間割から絞り込み中（{filters.selectedSlots.length}枠
                  {filters.faculty !== "すべて" ? `・${filters.faculty}` : ""}
                  {filters.semester !== "すべて" ? `・${filters.semester}` : ""}
                  {filters.rakutan ? "・楽単" : ""}）
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900"
            >
              <X className="h-3.5 w-3.5" />
              ランキングに戻る
            </button>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white px-5 py-12 text-center shadow-xs sm:px-6 sm:py-14">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                <SearchX className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-bold text-zinc-900 sm:text-base">
                条件に一致する授業が見つかりませんでした
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                コマの選択や学部・絞り込み条件を緩めて再度お試しください。
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTimetableOpen(true)}
                  className="rounded-full px-4 text-xs font-bold"
                >
                  マイ時間割でコマを選び直す
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearFilters}
                  className="rounded-full px-4 text-xs font-bold"
                >
                  条件をクリアして戻る
                </Button>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:gap-3.5">
              {filteredCourses.map((course) => {
                const easyAvg = averageEasy(course);
                const interestingAvg = averageInteresting(course);
                const gradeAvg = averageGradeScore(course);
                const courseTags = getReviewTags(course).slice(0, 5);
                const courseSemester = getCourseSemester(course);
                const lotteryBadge = getLotteryBadgeFromReviews(
                  course.reviews as Array<{ tags?: string[] | null }>,
                );
                const timetableCourse = {
                  id: course.id,
                  name: course.name,
                  teacher: course.teacher,
                  faculty: course.faculty,
                  day: course.day,
                  period: course.period,
                  semester: courseSemester || null,
                };

                return (
                  <li
                    key={course.id}
                    className="group relative rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#8e1728]/40 hover:shadow-md sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-zinc-500 sm:gap-x-2.5 sm:text-xs">
                          <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700">
                            {course.faculty}
                          </span>
                          <SemesterBadge semester={courseSemester} />
                          {lotteryBadge && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold sm:text-[11px] ${lotteryBadgeStyle(lotteryBadge.tone)}`}
                            >
                              <Ticket className="h-3 w-3" />
                              {lotteryBadge.label}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-zinc-400" />
                            {formatCourseTimeLabel(course.day, course.period)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <UserRound className="h-3.5 w-3.5 text-zinc-400" />
                            {course.teacher}
                          </span>
                        </div>

                        <h3 className="text-base font-bold tracking-tight text-zinc-900 transition-colors group-hover:text-[#8e1728] sm:text-lg">
                          <Link
                            href={`/class-detail/${course.id}`}
                            className="after:absolute after:inset-0 focus:outline-none"
                          >
                            {course.name}
                          </Link>
                        </h3>
                      </div>

                      <div className="relative z-10 flex shrink-0 items-center gap-2">
                        {/* PCのみ右上に配置（スマホはカード下部へ） */}
                        <div className="hidden sm:block">
                          <TimetableToggleButton course={timetableCourse} />
                        </div>
                        <span
                          aria-hidden="true"
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-50 text-zinc-400 transition-all group-hover:bg-[#8e1728] group-hover:text-white sm:h-8 sm:w-8"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>

                    {/* 3軸スコア並列表示 */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs sm:gap-2.5 sm:text-sm">
                      {course.reviews.length > 0 ? (
                        <>
                          <div className="inline-flex items-center gap-1 rounded-lg bg-amber-50/80 px-2 py-1 sm:gap-1.5 sm:px-2.5">
                            <span className="text-[10px] font-semibold text-amber-700 sm:text-[11px]">
                              楽単
                            </span>
                            <Stars rating={easyAvg} size={13} />
                            <span className="font-bold text-zinc-900 tabular-nums">
                              {easyAvg.toFixed(1)}
                            </span>
                          </div>
                          <div className="inline-flex items-center gap-1 rounded-lg bg-rose-50/80 px-2 py-1 sm:gap-1.5 sm:px-2.5">
                            <span className="text-[10px] font-semibold text-rose-700 sm:text-[11px]">
                              面白さ
                            </span>
                            <Hearts rating={interestingAvg} size={13} />
                            <span className="font-bold text-zinc-900 tabular-nums">
                              {interestingAvg.toFixed(1)}
                            </span>
                          </div>
                          <div className="inline-flex items-center gap-1 rounded-lg bg-emerald-50/80 px-2 py-1 sm:gap-1.5 sm:px-2.5">
                            <span className="text-[10px] font-semibold text-emerald-700 sm:text-[11px]">
                              成績
                            </span>
                            <Crowns rating={gradeAvg} size={13} />
                            <span className="font-bold text-zinc-900 tabular-nums">
                              {gradeAvg.toFixed(1)}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 tabular-nums sm:text-xs">
                            <MessageSquareText className="h-3.5 w-3.5 text-zinc-400" />
                            {course.reviews.length}件
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-zinc-400">
                          まだ口コミがありません
                        </span>
                      )}
                    </div>

                    {courseTags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 sm:mt-3">
                        {courseTags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="rounded-full bg-[#fdf2f4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8e1728]"
                          >
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {course.reviews.length > 0 && (
                      <p className="mt-3 line-clamp-2 rounded-xl bg-zinc-50 px-3 py-2 text-xs leading-relaxed text-zinc-600 sm:mt-3.5 sm:px-3.5 sm:py-2.5">
                        “{course.reviews[0].text}”
                      </p>
                    )}

                    {/* スマホ専用：カード下部の時間割追加ボタン */}
                    <div className="relative z-10 mt-3 flex items-center justify-end border-t border-zinc-100 pt-2.5 sm:hidden">
                      <TimetableToggleButton course={timetableCourse} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : (
        <RankingSection courses={initialCourses} />
      )}

      {/* マイ時間割ドロワー */}
      <TimetableDrawer
        open={timetableOpen}
        onOpenChange={setTimetableOpen}
        onSearchFromTimetable={handleSearchFromTimetable}
      />
    </div>
  );
}