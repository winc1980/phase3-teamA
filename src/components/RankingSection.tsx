"use client";

import {
  ChevronDown,
  ChevronRight,
  Clock,
  Crown,
  Flame,
  MessageSquareText,
  Sparkles,
  Trophy,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Hearts } from "@/components/hearts";
import { Stars } from "@/components/stars";
import { Badge } from "@/components/ui/badge";
import {
  averageEasy,
  averageInteresting,
  type Course,
  courses as dummyCourses,
  overallScore,
} from "@/data/dummy";

type RankingSectionProps = {
  /** 表示する授業データ（未指定時はダミーデータを使用） */
  courses?: Course[];
  /** 表示する最大件数（指定しない場合は全件表示） */
  limit?: number;
  /** 「もっと順位を見る」ボタンを表示するか（デフォルトは表示する） */
  showMoreLink?: boolean;
};

const FACULTIES = [
  "全学部（総合）",
  "政治経済学部",
  "法学部",
  "商学部",
  "基幹理工学部",
  "創造理工学部",
  "先進理工学部",
];

const RANKING_TABS = [
  { id: "popular" as const, label: "総合人気", icon: Crown },
  { id: "easy" as const, label: "楽単ランキング", icon: Sparkles },
  { id: "interesting" as const, label: "面白さランキング", icon: Flame },
];

export default function RankingSection({
  courses = dummyCourses,
  limit,
  showMoreLink = true,
}: RankingSectionProps) {
  const [rankingType, setRankingType] = useState<
    "popular" | "easy" | "interesting"
  >("popular");
  const [selectedFaculty, setSelectedFaculty] = useState("全学部（総合）");

  const filteredByFaculty =
    selectedFaculty === "全学部（総合）"
      ? courses
      : courses.filter(
          (course) =>
            selectedFaculty.startsWith(course.faculty) ||
            course.faculty.startsWith(selectedFaculty),
        );

  const sortedCourses = [...filteredByFaculty].sort((a, b) => {
    if (rankingType === "popular") {
      return overallScore(b) - overallScore(a);
    }
    if (rankingType === "easy") {
      return averageEasy(b) - averageEasy(a);
    }
    if (rankingType === "interesting") {
      return averageInteresting(b) - averageInteresting(a);
    }
    return 0;
  });

  const displayedCourses = limit
    ? sortedCourses.slice(0, limit)
    : sortedCourses;

  return (
    <section className="space-y-4">
      {/* セクションヘッダー */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#8e1728]">
            <Trophy className="h-3.5 w-3.5" />
            COURSE RANKING
          </p>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight text-zinc-900 sm:text-xl">
            人気の授業ランキング
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="ranking-department"
            className="text-xs font-semibold text-zinc-500"
          >
            学部
          </label>
          <select
            id="ranking-department"
            value={selectedFaculty}
            onChange={(e) => setSelectedFaculty(e.target.value)}
            className="h-9 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 shadow-2xs transition-all focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
          >
            {FACULTIES.map((faculty) => (
              <option key={faculty} value={faculty}>
                {faculty}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* セグメント切り替えタブ */}
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-zinc-200/80 bg-zinc-100/90 p-1">
        {RANKING_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = rankingType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRankingType(tab.id)}
              aria-pressed={isActive}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                isActive
                  ? "bg-white text-[#8e1728] shadow-xs ring-1 ring-zinc-200/80"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 ${
                  isActive ? "text-[#8e1728]" : "text-zinc-400"
                }`}
              />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ランキングカード一覧 */}
      {displayedCourses.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center shadow-xs">
          <p className="text-sm font-bold text-zinc-700">
            選択した学部の授業データがまだありません
          </p>
          <button
            type="button"
            onClick={() => setSelectedFaculty("全学部（総合）")}
            className="mt-3 cursor-pointer text-xs font-bold text-[#8e1728] hover:underline"
          >
            全学部（総合）に戻す
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3.5">
          {displayedCourses.map((course, index) => {
            const rank = index + 1;
            const avg = averageEasy(course);
            const funAvg = averageInteresting(course);

            const courseTagsList = [
              ["過去問あり", "出席ゆるい", "テスト重視"],
              ["毎週課題あり", "実力がつく", "演習中心"],
              ["期末試験難", "出席必須", "語学必修"],
            ];
            const tags = courseTagsList[index % courseTagsList.length];

            const rankStyle =
              rank === 1
                ? "border-amber-200 bg-gradient-to-b from-amber-50 to-amber-100/70 text-amber-700"
                : rank === 2
                  ? "border-zinc-200 bg-gradient-to-b from-zinc-50 to-zinc-200/60 text-zinc-600"
                  : rank === 3
                    ? "border-orange-200 bg-gradient-to-b from-orange-50 to-orange-100/70 text-orange-800"
                    : "border-zinc-200/80 bg-zinc-50 text-zinc-500";

            const crownColor =
              rank === 1
                ? "text-amber-500"
                : rank === 2
                  ? "text-zinc-400"
                  : "text-orange-600";

            return (
              <li key={course.id}>
                <Link
                  href={`/class-detail/${course.id}`}
                  className="group flex items-start gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#8e1728]/40 hover:shadow-md"
                >
                  {/* 順位バッジ */}
                  <div
                    className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border ${rankStyle}`}
                  >
                    {rank <= 3 ? (
                      <>
                        <Crown className={`h-3.5 w-3.5 ${crownColor}`} />
                        <span className="mt-0.5 text-sm leading-none font-extrabold tabular-nums">
                          {rank}
                        </span>
                      </>
                    ) : (
                      <span className="text-sm font-bold tabular-nums">
                        {rank}
                      </span>
                    )}
                  </div>

                  {/* 授業情報 */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        {/* メタ情報行 */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                          <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700">
                            {course.faculty}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-zinc-400" />
                            {course.day}曜{course.period}限
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <UserRound className="h-3.5 w-3.5 text-zinc-400" />
                            {course.teacher}
                          </span>
                        </div>

                        {/* 授業名 */}
                        <h3 className="text-base font-bold tracking-tight text-zinc-900 transition-colors group-hover:text-[#8e1728] sm:text-lg">
                          {course.name}
                        </h3>
                      </div>

                      <span className="mt-1 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-50 text-zinc-400 transition-all group-hover:bg-[#8e1728] group-hover:text-white sm:flex">
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>

                    {/* 評価スコア */}
                    <div className="mt-3 flex flex-wrap items-center gap-2.5 text-sm">
                      {course.reviews.length > 0 ? (
                        <>
                          <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50/80 px-2.5 py-1">
                            <span className="text-[11px] font-semibold text-amber-700">
                              楽単
                            </span>
                            <Stars rating={avg} />
                            <span className="font-bold text-zinc-900 tabular-nums">
                              {avg.toFixed(1)}
                            </span>
                          </div>
                          <div className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50/80 px-2.5 py-1">
                            <span className="text-[11px] font-semibold text-rose-700">
                              面白さ
                            </span>
                            <Hearts rating={funAvg} />
                            <span className="font-bold text-zinc-900 tabular-nums">
                              {funAvg.toFixed(1)}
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
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="rounded-full bg-[#fdf2f4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8e1728]"
                        >
                          #{tag}
                        </Badge>
                      ))}
                    </div>

                    {/* 最新口コミプレビュー */}
                    {course.reviews.length > 0 && (
                      <p className="mt-3.5 line-clamp-2 rounded-xl bg-zinc-50 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-600">
                        “{course.reviews[0].text}”
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {/* もっと順位を見るボタン */}
      {showMoreLink && (
        <div className="pt-2 pb-2 text-center">
          <Link
            href="/rankings"
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-6 py-2.5 text-sm font-bold text-zinc-700 shadow-xs transition-all hover:border-[#8e1728]/50 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
          >
            <span>すべてのランキングを見る</span>
            <ChevronDown className="h-4 w-4" />
          </Link>
        </div>
      )}
    </section>
  );
}