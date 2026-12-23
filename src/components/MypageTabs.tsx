"use client";

import {
  Bookmark,
  BookOpenCheck,
  ChevronRight,
  Clock,
  GraduationCap,
  LogIn,
  MessageSquareText,
  ThumbsUp,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Hearts } from "@/components/hearts";
import PopupButton from "@/components/PopupButton";
import { Stars } from "@/components/stars";
import { Badge } from "@/components/ui/badge";

export type MyReviewItem = {
  reviewId: number;
  courseId: number;
  courseName: string;
  faculty: string;
  day: string;
  period: number;
  teacher: string;
  easy: number;
  interesting: number;
  text: string;
  tags: string[];
  helpful: number;
  createdAt: string;
};

export type FavoriteCourseItem = {
  id: number;
  name: string;
  faculty: string;
  day: string;
  period: number;
  teacher?: string;
};

type MypageTabsProps = {
  isLoggedIn: boolean;
  myReviews: MyReviewItem[];
  favoriteCourses: FavoriteCourseItem[];
};

export default function MypageTabs({
  isLoggedIn,
  myReviews,
  favoriteCourses,
}: MypageTabsProps) {
  const [activeTab, setActiveTab] = useState<
    "reviews" | "favorites" | "moodle"
  >("reviews");

  const tabs = [
    {
      id: "reviews" as const,
      label: "投稿した口コミ",
      count: myReviews.length,
      icon: MessageSquareText,
    },
    {
      id: "favorites" as const,
      label: "お気に入り授業",
      count: favoriteCourses.length,
      icon: Bookmark,
    },
    {
      id: "moodle" as const,
      label: "履修済み講義",
      count: null,
      icon: BookOpenCheck,
    },
  ];

  return (
    <section className="space-y-4">
      {/* タブバー */}
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-zinc-200/80 bg-zinc-100/90 p-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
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
              {tab.count !== null && (
                <span
                  className={`hidden rounded-full px-1.5 py-0.5 text-[11px] tabular-nums sm:inline-block ${
                    isActive
                      ? "bg-[#fdf2f4] text-[#8e1728]"
                      : "bg-zinc-200/70 text-zinc-500"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* タブ1：投稿した口コミ一覧 */}
      {activeTab === "reviews" && (
        <div className="space-y-3.5">
          {!isLoggedIn ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white px-6 py-14 text-center shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fdf2f4] text-[#8e1728]">
                <LogIn className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-bold text-zinc-900">
                ログインすると自分の口コミを確認できます
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                早稲田メール（@waseda.jp）でログインしてください。
              </p>
              <Link
                href="/login"
                className="mt-5 rounded-full bg-[#8e1728] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#731220]"
              >
                早稲田メールでログイン
              </Link>
            </div>
          ) : myReviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white px-6 py-14 text-center shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                <MessageSquareText className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-bold text-zinc-900">
                まだ投稿した口コミがありません
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                履修した授業のレビューを投稿すると、ここに一覧表示されます。
              </p>
              <Link
                href="/"
                className="mt-5 rounded-full bg-[#8e1728] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#731220]"
              >
                授業を探して口コミを書く
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3.5">
              {myReviews.map((review) => (
                <li
                  key={review.reviewId}
                  className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs transition-all hover:border-[#8e1728]/40 hover:shadow-md"
                >
                  <Link
                    href={`/class-detail/${review.courseId}`}
                    className="group block p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                          <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700">
                            {review.faculty}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-zinc-400" />
                            {review.day}曜{review.period}限
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <UserRound className="h-3.5 w-3.5 text-zinc-400" />
                            {review.teacher}
                          </span>
                        </div>

                        <h3 className="text-base font-bold tracking-tight text-zinc-900 transition-colors group-hover:text-[#8e1728] sm:text-lg">
                          {review.courseName}
                        </h3>
                      </div>

                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-50 text-zinc-400 transition-all group-hover:bg-[#8e1728] group-hover:text-white">
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>

                    {/* 自分がつけた評価スコア */}
                    <div className="mt-3 flex flex-wrap items-center gap-2.5 text-sm">
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50/80 px-2.5 py-1">
                        <span className="text-[11px] font-semibold text-amber-700">
                          楽単
                        </span>
                        <Stars rating={review.easy} />
                        <span className="font-bold text-zinc-900 tabular-nums">
                          {review.easy.toFixed(1)}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50/80 px-2.5 py-1">
                        <span className="text-[11px] font-semibold text-rose-700">
                          面白さ
                        </span>
                        <Hearts rating={review.interesting} />
                        <span className="font-bold text-zinc-900 tabular-nums">
                          {review.interesting.toFixed(1)}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-400 tabular-nums">
                        <ThumbsUp className="h-3.5 w-3.5" />
                        {review.helpful}
                      </span>
                      <span className="text-xs text-zinc-400 tabular-nums">
                        {review.createdAt}
                      </span>
                    </div>

                    {/* タグ */}
                    {review.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {review.tags.map((tag) => (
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

                    {/* 自分の口コミ本文 */}
                    <p className="mt-3.5 line-clamp-3 whitespace-pre-wrap rounded-xl bg-zinc-50 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-600">
                      {review.text}
                    </p>
                  </Link>

                  {/* カード下部アクションバー */}
                  <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/60 px-5 py-2.5">
                    <span className="text-[11px] text-zinc-400">
                      投稿の管理
                    </span>
                    <div className="flex items-center gap-2">
                      <PopupButton
                        label="編集"
                        className1="cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 py-1 text-xs font-bold text-zinc-700 transition hover:bg-zinc-100"
                        className2="absolute top-0 w-full bg-zinc-100 px-3 py-2 text-sm font-bold text-zinc-900"
                        className3="rounded-lg border border-zinc-200 bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-800 hover:border-zinc-400"
                        title="投稿の編集"
                      >
                        <div className="space-y-1 text-sm text-zinc-600">
                          <p>
                            「編集」ボタンをクリックすると、この投稿のデータを編集することができます。
                          </p>
                        </div>
                      </PopupButton>

                      <PopupButton
                        label="削除"
                        className1="cursor-pointer rounded-lg border border-[#8e1728]/20 bg-[#fdf2f4] px-3 py-1 text-xs font-bold text-[#8e1728] transition hover:bg-[#8e1728] hover:text-white"
                        className2="absolute top-0 w-full bg-[#8e1728] px-3 py-2 text-sm font-bold text-white"
                        className3="rounded-lg bg-[#8e1728] px-3 py-1 text-xs font-bold text-white hover:bg-[#731220]"
                        title="投稿の削除"
                      >
                        <div className="space-y-1 text-sm text-zinc-600">
                          <p>
                            「削除」ボタンをクリックすると、この投稿のデータは削除されます。
                          </p>
                          <p className="font-semibold text-[#8e1728]">
                            一度削除すると元には戻せません。
                          </p>
                        </div>
                      </PopupButton>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* タブ2：お気に入り授業一覧 */}
      {activeTab === "favorites" && (
        <div className="space-y-3.5">
          {favoriteCourses.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white px-6 py-14 text-center shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                <Bookmark className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-bold text-zinc-900">
                お気に入り登録した授業がありません
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                気になる授業の詳細ページから保存しておくと、履修登録前にすぐ見返せます。
              </p>
              <Link
                href="/"
                className="mt-5 rounded-full bg-[#8e1728] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#731220]"
              >
                授業を探す
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {favoriteCourses.map((course) => (
                <li key={course.id}>
                  <Link
                    href={`/class-detail/${course.id}`}
                    className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#8e1728]/40 hover:shadow-md"
                  >
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="secondary"
                          className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700"
                        >
                          {course.faculty}
                        </Badge>
                        <Badge
                          variant="secondary"
                          className="rounded-md bg-[#fdf2f4] px-2 py-0.5 text-[11px] font-semibold text-[#8e1728]"
                        >
                          <Clock className="mr-1 h-3 w-3" />
                          {course.day}曜{course.period}限
                        </Badge>
                      </div>

                      <h3 className="truncate text-base font-bold tracking-tight text-zinc-900 transition-colors group-hover:text-[#8e1728]">
                        {course.name}
                      </h3>

                      {course.teacher && (
                        <p className="inline-flex items-center gap-1 text-xs text-zinc-500">
                          <UserRound className="h-3.5 w-3.5 text-zinc-400" />
                          {course.teacher}
                        </p>
                      )}
                    </div>

                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-50 text-zinc-400 transition-all group-hover:bg-[#8e1728] group-hover:text-white">
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* タブ3：Moodle連携 */}
      {activeTab === "moodle" && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fdf2f4] text-[#8e1728]">
            <GraduationCap className="h-6 w-6" />
          </div>
          <Badge
            variant="secondary"
            className="mt-4 rounded-full bg-[#fdf2f4] px-3 py-0.5 text-[11px] font-bold text-[#8e1728]"
          >
            Coming Soon
          </Badge>
          <p className="mt-2.5 text-base font-bold text-zinc-900">
            Moodle 履修済み講義の連携機能
          </p>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-500">
            Waseda Moodle の履修履歴を取り込むことで、履修済みの講義を一覧管理したり、そのままスムーズに口コミ投稿できるようになる予定です。
          </p>
        </div>
      )}
    </section>
  );
}