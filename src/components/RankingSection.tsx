"use client";

import {
  ChevronRight,
  Clock,
  Crown,
  Flame,
  MessageSquareText,
  Sparkles,
  Ticket,
  Trophy,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Crowns } from "@/components/crowns";
import { Hearts } from "@/components/hearts";
import { SemesterBadge } from "@/components/SemesterBadge";
import { Stars } from "@/components/stars";
import { TimetableToggleButton } from "@/components/TimetableDrawer";
import { Badge } from "@/components/ui/badge";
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

type RankingType = "popular" | "easy" | "interesting" | "grade";

type RankingSectionProps = {
  courses: Course[];
  limit?: number;
  showMoreLink?: boolean;
};

const FACULTIES = [
  "全学部（総合）",
  "オープン科目",
  "政治経済学部",
  "法学部",
  "文化構想学部",
  "文学部",
  "教育学部",
  "商学部",
  "基幹理工学部",
  "創造理工学部",
  "先進理工学部",
  "社会科学部",
  "人間科学部",
  "スポーツ科学部",
  "国際教養学部",
] as const;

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

function getCourseSemester(course: Course): string {
  if ("semester" in course && typeof course.semester === "string") {
    return course.semester;
  }
  return "";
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

function calcPopularScore(course: Course, globalAvg: number): number {
  const count = course.reviews.length;
  if (count === 0) return 0;
  const courseAvg =
    (averageEasy(course) +
      averageInteresting(course) +
      averageGradeScore(course)) /
    3;
  const standardCount = 10;
  return (
    (count / (count + standardCount)) * courseAvg +
    (standardCount / (count + standardCount)) * globalAvg
  );
}

function getRankBadgeStyle(rank: number): string {
  if (rank === 1) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  if (rank === 2) {
    return "border-zinc-200 bg-zinc-100 text-zinc-600";
  }
  if (rank === 3) {
    return "border-orange-200 bg-orange-50 text-orange-700";
  }
  return "border-zinc-200/80 bg-zinc-50 text-zinc-500";
}

export default function RankingSection({
  courses,
  limit,
  showMoreLink = true,
}: RankingSectionProps) {
  const [rankingType, setRankingType] = useState<RankingType>("popular");
  const [selectedFaculty, setSelectedFaculty] =
    useState<string>("全学部（総合）");

  const filteredByFaculty = courses.filter((course) => {
    if (selectedFaculty === "全学部（総合）") return true;
    if (selectedFaculty === "オープン科目") {
      return (
        course.faculty.includes("オープン") ||
        course.faculty.toUpperCase().includes("GEC")
      );
    }
    return (
      selectedFaculty.startsWith(course.faculty) ||
      course.faculty.startsWith(selectedFaculty)
    );
  });

  const reviewedCourses = filteredByFaculty.filter((c) => c.reviews.length > 0);
  const globalAvg =
    reviewedCourses.length > 0
      ? reviewedCourses.reduce(
          (sum, c) =>
            sum +
            (averageEasy(c) + averageInteresting(c) + averageGradeScore(c)) / 3,
          0,
        ) / reviewedCourses.length
      : 3;

  const sortedCourses = [...filteredByFaculty].sort((a, b) => {
    if (a.reviews.length === 0 && b.reviews.length > 0) return 1;
    if (a.reviews.length > 0 && b.reviews.length === 0) return -1;

    if (rankingType === "easy") {
      return (
        averageEasy(b) - averageEasy(a) || b.reviews.length - a.reviews.length
      );
    }
    if (rankingType === "interesting") {
      return (
        averageInteresting(b) - averageInteresting(a) ||
        b.reviews.length - a.reviews.length
      );
    }
    if (rankingType === "grade") {
      return (
        averageGradeScore(b) - averageGradeScore(a) ||
        b.reviews.length - a.reviews.length
      );
    }
    return calcPopularScore(b, globalAvg) - calcPopularScore(a, globalAvg);
  });

  const maxItems = limit ?? (showMoreLink ? 5 : sortedCourses.length);
  const displayCourses = sortedCourses.slice(0, maxItems);

  const tabs: Array<{
    key: RankingType;
    label: string;
    icon: typeof Trophy;
  }> = [
    { key: "popular", label: "総合人気", icon: Trophy },
    { key: "easy", label: "楽単ランキング", icon: Sparkles },
    { key: "interesting", label: "面白さランキング", icon: Flame },
    { key: "grade", label: "好成績ランキング", icon: Crown },
  ];

  return (
    <section className="space-y-4">
      {/* ヘッダー */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#8e1728]">
            <Trophy className="h-3.5 w-3.5" />
            COURSE RANKING
          </p>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-zinc-900">
            人気の授業ランキング
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="ranking-faculty-select"
            className="text-xs font-semibold text-zinc-500"
          >
            学部
          </label>
          <select
            id="ranking-faculty-select"
            value={selectedFaculty}
            onChange={(e) => setSelectedFaculty(e.target.value)}
            className="h-9 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800 shadow-2xs transition focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
          >
            {FACULTIES.map((fac) => (
              <option key={fac} value={fac}>
                {fac === "オープン科目" ? "オープン科目（GEC）" : fac}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* タブ切り替え */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-zinc-200/80 bg-zinc-100/80 p-1.5 sm:grid-cols-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = rankingType === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRankingType(tab.key)}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                active
                  ? "bg-white text-[#8e1728] shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ランキング一覧 */}
      {displayCourses.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center shadow-xs">
          <p className="text-sm font-bold text-zinc-800">
            該当する学部の授業がまだ登録されていません
          </p>
        </div>
      ) : (
        <ol className="grid grid-cols-1 gap-3.5">
          {displayCourses.map((course, index) => {
            const rank = index + 1;
            const easyAvg = averageEasy(course);
            const interestingAvg = averageInteresting(course);
            const gradeAvg = averageGradeScore(course);
            const courseTags = getReviewTags(course).slice(0, 5);
            const courseSemester = getCourseSemester(course);
            const lotteryBadge = getLotteryBadgeFromReviews(
              course.reviews as Array<{ tags?: string[] | null }>,
            );

            return (
              <li
                key={course.id}
                className="group relative flex items-start gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#8e1728]/40 hover:shadow-md"
              >
                {/* 順位バッジ */}
                <div
                  className={`mt-0.5 flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border text-xs font-bold tabular-nums ${getRankBadgeStyle(rank)}`}
                >
                  {rank <= 3 && <Crown className="mb-0.5 h-3.5 w-3.5" />}
                  <span>{rank}</span>
                </div>

                {/* カード本体 */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
                        <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700">
                          {course.faculty}
                        </span>
                        <SemesterBadge semester={courseSemester} />
                        {lotteryBadge && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${lotteryBadgeStyle(lotteryBadge.tone)}`}
                          >
                            <Ticket className="h-3 w-3" />
                            {lotteryBadge.label}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-zinc-400" />
                          {course.day}曜{course.period}限
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <UserRound className="h-3.5 w-3.5 text-zinc-400" />
                          {course.teacher}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold tracking-tight text-zinc-900 transition-colors group-hover:text-[#8e1728]">
                        <Link
                          href={`/class-detail/${course.id}`}
                          className="after:absolute after:inset-0 focus:outline-none"
                        >
                          {course.name}
                        </Link>
                      </h3>
                    </div>

                    <div className="relative z-10 flex shrink-0 items-center gap-2">
                      <TimetableToggleButton
                        course={{
                          id: course.id,
                          name: course.name,
                          teacher: course.teacher,
                          faculty: course.faculty,
                          day: course.day,
                          period: course.period,
                          semester: courseSemester || null,
                        }}
                      />
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-50 text-zinc-400 transition-all group-hover:bg-[#8e1728] group-hover:text-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>

                  {/* 3軸スコア並列表示 */}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    {course.reviews.length > 0 ? (
                      <>
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50/80 px-2.5 py-1">
                          <span className="text-[11px] font-semibold text-amber-700">
                            楽単
                          </span>
                          <Stars rating={easyAvg} size={14} />
                          <span className="font-bold text-zinc-900 tabular-nums">
                            {easyAvg.toFixed(1)}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50/80 px-2.5 py-1">
                          <span className="text-[11px] font-semibold text-rose-700">
                            面白さ
                          </span>
                          <Hearts rating={interestingAvg} size={14} />
                          <span className="font-bold text-zinc-900 tabular-nums">
                            {interestingAvg.toFixed(1)}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50/80 px-2.5 py-1">
                          <span className="text-[11px] font-semibold text-emerald-700">
                            成績
                          </span>
                          <Crowns rating={gradeAvg} size={14} />
                          <span className="font-bold text-zinc-900 tabular-nums">
                            {gradeAvg.toFixed(1)}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 tabular-nums">
                          <MessageSquareText className="h-3.5 w-3.5 text-zinc-400" />
                          {course.reviews.length}件の口コミ
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-zinc-400">
                        まだ口コミがありません
                      </span>
                    )}
                  </div>

                  {/* タグ */}
                  {courseTags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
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

                  {/* 最新口コミ抜粋 */}
                  {course.reviews.length > 0 && (
                    <p className="mt-3.5 line-clamp-2 rounded-xl bg-zinc-50 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-600">
                      “{course.reviews[0].text}”
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {/* もっと見るリンク */}
      {showMoreLink && sortedCourses.length > maxItems && (
        <div className="flex justify-center pt-1">
          <Link
            href="/rankings"
            className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-5 py-2 text-xs font-bold text-zinc-700 shadow-2xs transition hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
          >
            ランキングをもっと見る（全{sortedCourses.length}件）
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}