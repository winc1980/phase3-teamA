"use client";

import Link from "next/link";
import { useState } from "react";
import RankingSection from "@/components/RankingSection";
import SearchSection, { type SearchFilters } from "@/components/SearchSection";
import {
  averageEasy,
  averageInteresting,
  type Course,
} from "@/data/dummy";
import { Hearts } from "@/components/hearts";
import { Stars } from "@/components/stars";

export default function TopCourseExplorer({
  initialCourses,
}: {
  initialCourses: Course[];
}) {
  const [filters, setFilters] = useState<SearchFilters | null>(null);

  const filteredCourses = filters
    ? initialCourses.filter((course) => {
        const easyAvg = averageEasy(course);
        const interestingAvg = averageInteresting(course);

        const kw = filters.keyword.trim().toLowerCase();
        const matchesKeyword =
          kw === "" ||
          course.name.toLowerCase().includes(kw) ||
          course.teacher.toLowerCase().includes(kw);

        const matchesFaculty =
          filters.faculty === "すべて" ||
          filters.faculty.startsWith(course.faculty) ||
          course.faculty.startsWith(filters.faculty);

        const matchesStar3 = !filters.minStar3 || easyAvg >= 3;
        const matchesHeart3 = !filters.minHeart3 || interestingAvg >= 3;
        const matchesRakutan = !filters.rakutan || easyAvg >= 4;
        const matchesInteresting = !filters.interesting || interestingAvg >= 4;

        const courseSlot = `${course.day}-${course.period}`;
        const matchesSlot =
          filters.selectedSlots.length === 0 ||
          filters.selectedSlots.includes(courseSlot);

        return (
          matchesKeyword &&
          matchesFaculty &&
          matchesStar3 &&
          matchesHeart3 &&
          matchesRakutan &&
          matchesInteresting &&
          matchesSlot
        );
      })
    : [];

  return (
    <div className="flex flex-col gap-6">
      <SearchSection onSearch={(newFilters) => setFilters(newFilters)} />

      {filters ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold text-zinc-900">
              🔍 検索結果（{filteredCourses.length}件）
            </h2>
            <button
              type="button"
              onClick={() => setFilters(null)}
              className="text-xs font-bold text-[#8e1728] hover:underline"
            >
              × 検索をクリアしてランキングに戻る
            </button>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
              <p className="text-sm font-bold text-zinc-700">
                条件に一致する授業が見つかりませんでした
              </p>
              <button
                type="button"
                onClick={() => setFilters(null)}
                className="mt-3 rounded-full bg-[#8e1728] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#721220]"
              >
                検索条件をリセットする
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3">
  {filteredCourses.map((course, index) => {
    const easyAvg = averageEasy(course);
    const interestingAvg = averageInteresting(course);

    const courseTagsList = [
      ["過去問あり", "出席ゆるい", "テスト重視"],
      ["毎週課題あり", "実力がつく", "演習中心"],
      ["期末試験難", "出席必須", "語学必修"],
    ];
    const tags = courseTagsList[index % courseTagsList.length];

    return (
      <li key={course.id}>
        <Link
          href={`/class-detail/${course.id}`}
          className="block rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-[#8e1728] hover:shadow-md"
        >
          <div className="text-base font-bold text-zinc-900 sm:text-lg">
            {course.name}{" "}
            <span className="text-xs font-normal text-zinc-600 sm:text-sm">
              [{course.faculty} / {course.day}曜{course.period}限 / 担当：{course.teacher}]
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm">
            {course.reviews.length > 0 ? (
              <>
                <div className="flex items-center gap-1">
                  <Stars rating={easyAvg} />
                  <span className="font-bold text-zinc-800">
                    {easyAvg.toFixed(1)}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Hearts rating={interestingAvg} />
                  <span className="font-bold text-zinc-800">
                    {interestingAvg.toFixed(1)}
                  </span>
                </div>
                <span className="text-xs text-zinc-500">
                  （口コミ {course.reviews.length}件）
                </span>
              </>
            ) : (
              <span className="text-zinc-400">口コミなし</span>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[#e6b8be] bg-[#fbeeef] px-2.5 py-0.5 text-xs font-bold text-[#8e1728]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-2.5 flex items-end justify-between gap-3">
            {course.reviews.length > 0 ? (
              <p className="line-clamp-2 text-xs leading-relaxed text-zinc-700 sm:text-sm">
                {course.reviews[0].text}
              </p>
            ) : (
              <span />
            )}
            <span className="shrink-0 text-xs font-bold text-[#8e1728]">
              詳細を見る →
            </span>
          </div>
        </Link>
      </li>
    );
  })}
</ul>
          )}
        </section>
      ) : (
        <RankingSection/>
      )}
    </div>
  );
}