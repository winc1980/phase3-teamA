"use client";

import {
  Bookmark,
  BookOpen,
  Check,
  Clock,
  ExternalLink,
  MessageSquareText,
  Pencil,
  Save,
  StickyNote,
  ThumbsUp,
  Trash2,
  UserRound,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateFavoriteMemo } from "@/app/actions/interactions";
import { deleteReview, updateReview } from "@/app/actions/review";
import { Crowns } from "@/components/crowns";
import { Hearts } from "@/components/hearts";
import { type ReviewInput, ReviewModal } from "@/components/ReviewModal";
import { SemesterBadge } from "@/components/SemesterBadge";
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
  gradeScore: number;
  text: string;
  tags: string[] | null;
  helpful: number | null;
  createdAt: string;
};

export type FavoriteCourseItem = {
  id: number;
  name: string;
  faculty: string;
  semester?: string | null;
  day: string;
  period: number;
  teacher: string;
  memo: string;
};

type MypageTabsProps = {
  isLoggedIn: boolean;
  myReviews: MyReviewItem[];
  favoriteCourses: FavoriteCourseItem[];
};

const MAX_VISIBLE_TAGS = 5;

const QUICK_MEMO_CHIPS = [
  "1次登録で出す",
  "2次登録の候補",
  "落ちたら第2希望",
  "空きコマ調整用",
];

function FavoriteMemoCard({ course }: { course: FavoriteCourseItem }) {
  const [memo, setMemo] = useState(course.memo);
  const [savedMemo, setSavedMemo] = useState(course.memo);
  const [isPending, startTransition] = useTransition();

  const isDirty = memo.trim() !== savedMemo.trim();

  const handleSave = () => {
    startTransition(async () => {
      const res = await updateFavoriteMemo(course.id, memo);
      if (res.ok) {
        setSavedMemo(res.memo);
        setMemo(res.memo);
        toast.success("登録メモを保存しました");
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <li className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition hover:border-[#8e1728]/35">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500">
          <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700">
            {course.faculty}
          </span>
          <SemesterBadge semester={course.semester} />
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-zinc-400" />
            {course.day}曜{course.period}限
          </span>
          <span className="inline-flex items-center gap-1">
            <UserRound className="h-3.5 w-3.5 text-zinc-400" />
            {course.teacher}
          </span>
        </div>
        <Link
          href={`/class-detail/${course.id}`}
          className="inline-flex items-center gap-1.5 text-base font-bold text-zinc-900 transition hover:text-[#8e1728]"
        >
          <span>{course.name}</span>
          <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
        </Link>
      </div>

      {/* 履修登録用1行メモ */}
      <div className="mt-4 space-y-2 rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-600">
            <StickyNote className="h-3.5 w-3.5 text-[#8e1728]" />
            履修登録メモ（自分だけが見られます）
          </span>
          <div className="flex flex-wrap gap-1">
            {QUICK_MEMO_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setMemo(chip)}
                className="cursor-pointer rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-zinc-600 transition hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            maxLength={120}
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            aria-label="履修登録メモ"
            placeholder="例：1次で出す／落ちたら火2の〇〇に変更"
            className="h-9 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs text-zinc-800 placeholder-zinc-400 focus:border-[#8e1728]/50 focus:ring-2 focus:ring-[#8e1728]/10 focus:outline-none"
          />
          <button
            type="button"
            disabled={isPending || !isDirty}
            onClick={handleSave}
            className={`inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg px-3.5 text-xs font-bold transition ${
              isDirty
                ? "bg-[#8e1728] text-white shadow-2xs hover:bg-[#731220]"
                : "border border-zinc-200 bg-white text-zinc-400"
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {isDirty ? (
              <>
                <Save className="h-3.5 w-3.5" />
                {isPending ? "保存中..." : "メモを保存"}
              </>
            ) : (
              <>
                <Check className="h-3.5 w-3.5" />
                保存済み
              </>
            )}
          </button>
        </div>
      </div>
    </li>
  );
}

export default function MypageTabs({
  isLoggedIn,
  myReviews,
  favoriteCourses,
}: MypageTabsProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "enrolled" | "reviews" | "favorites"
  >("reviews");
  const [editingReview, setEditingReview] = useState<MyReviewItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [expandedTagReviewIds, setExpandedTagReviewIds] = useState<number[]>(
    [],
  );
  const [isPending, startTransition] = useTransition();

  const toggleExpandTags = (reviewId: number) => {
    setExpandedTagReviewIds((prev) =>
      prev.includes(reviewId)
        ? prev.filter((id) => id !== reviewId)
        : [...prev, reviewId],
    );
  };

  const handleUpdateReview = (input: ReviewInput) => {
    if (!editingReview) return;
    startTransition(async () => {
      try {
        await updateReview(editingReview.reviewId, input);
        toast.success("口コミを更新しました");
        setEditingReview(null);
        router.refresh();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "口コミの更新に失敗しました",
        );
      }
    });
  };

  const handleDeleteReview = (reviewId: number) => {
    startTransition(async () => {
      try {
        await deleteReview(reviewId);
        toast.success("口コミを削除しました");
        setConfirmDeleteId(null);
        router.refresh();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "口コミの削除に失敗しました",
        );
      }
    });
  };

  if (!isLoggedIn) {
    return (
      <div className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center shadow-xs">
        <p className="text-sm font-bold text-zinc-800">
          ログインすると、履修中の授業や投稿した口コミ・お気に入りメモが利用できます
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          上部の「早稲田メールでログイン」からサインインしてください。
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      {/* タブ切り替え（3タブ・件数表示を統一） */}
      <div className="grid grid-cols-1 gap-1.5 rounded-2xl border border-zinc-200/80 bg-white p-1.5 shadow-xs sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setActiveTab("reviews")}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            activeTab === "reviews"
              ? "bg-[#8e1728] text-white shadow-2xs"
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          }`}
        >
          <MessageSquareText className="h-4 w-4" />
          投稿した口コミ（{myReviews.length}）
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("favorites")}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            activeTab === "favorites"
              ? "bg-[#8e1728] text-white shadow-2xs"
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          }`}
        >
          <Bookmark className="h-4 w-4" />
          お気に入り・メモ（{favoriteCourses.length}）
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("enrolled")}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
            activeTab === "enrolled"
              ? "bg-[#8e1728] text-white shadow-2xs"
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          履修中の授業（0）
        </button>
      </div>

      {/* タブ中身 */}
      {activeTab === "enrolled" ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-12 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fdf2f4] text-[#8e1728]">
            <BookOpen className="h-6 w-6" />
          </div>
          <span className="mt-3 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-600">
            Moodle連携 準備中
          </span>
          <p className="mt-2 text-sm font-bold text-zinc-900">
            履修中の授業は Waseda Moodle から取得予定
          </p>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-zinc-500">
            今後、Moodle と連携して現在履修している授業一覧を自動で表示し、そのまま口コミを投稿できるようにする予定です。
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-full bg-[#8e1728] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#731220]"
          >
            授業一覧から探す
          </Link>
        </div>
      ) : activeTab === "reviews" ? (
        myReviews.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center shadow-xs">
            <p className="text-sm font-bold text-zinc-800">
              まだ投稿した口コミはありません
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              履修した授業の詳細ページから最初の口コミを投稿してみましょう。
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex rounded-full bg-[#8e1728] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#731220]"
            >
              授業を探す
            </Link>
          </div>
        ) : (
          <ul className="space-y-3.5">
            {myReviews.map((review) => {
              const tags = review.tags ?? [];
              const isExpanded = expandedTagReviewIds.includes(review.reviewId);
              const visibleTags = isExpanded
                ? tags
                : tags.slice(0, MAX_VISIBLE_TAGS);
              const hiddenTags = tags.slice(MAX_VISIBLE_TAGS);
              const isConfirming = confirmDeleteId === review.reviewId;

              return (
                <li
                  key={review.reviewId}
                  className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500">
                        <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-semibold text-zinc-700">
                          {review.faculty}
                        </span>
                        <span>
                          {review.day}曜{review.period}限
                        </span>
                        <span>{review.teacher}</span>
                        <span className="text-zinc-400">
                          投稿日: {review.createdAt}
                        </span>
                      </div>
                      <Link
                        href={`/class-detail/${review.courseId}`}
                        className="inline-flex items-center gap-1.5 text-base font-bold text-zinc-900 transition hover:text-[#8e1728]"
                      >
                        <span>{review.courseName}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
                      </Link>
                    </div>

                    {/* 編集（枠あり）・削除（枠なし控えめ→ホバーで赤） */}
                    <div className="flex items-center gap-1.5">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDeleteReview(review.reviewId)}
                            className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
                          >
                            {isPending ? "削除中..." : "本当に削除"}
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                          >
                            やめる
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setEditingReview(review)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold text-zinc-700 transition hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            編集
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(review.reviewId)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            削除
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* 3軸スコア並列表示 */}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 font-bold text-amber-800">
                      楽単 <Stars rating={review.easy} size={13} />
                      {review.easy}.0
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 font-bold text-rose-800">
                      面白さ <Hearts rating={review.interesting} size={13} />
                      {review.interesting}.0
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800">
                      成績 <Crowns rating={review.gradeScore} size={13} />
                      {review.gradeScore}.0
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-500 tabular-nums">
                      <ThumbsUp className="h-3.5 w-3.5 text-zinc-400" />
                      参考になった {review.helpful ?? 0}
                    </span>
                  </div>

                  {/* タグ（最初の5個＋残りは +N で省略・クリックで展開可） */}
                  {tags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {visibleTags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="rounded-full bg-[#fdf2f4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8e1728]"
                        >
                          #{tag}
                        </Badge>
                      ))}
                      {hiddenTags.length > 0 && (
  <button
    type="button"
    onClick={() => toggleExpandTags(review.reviewId)}
    title={hiddenTags.map((t) => `#${t}`).join(" ")}
    className="inline-flex cursor-pointer items-center gap-0.5 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-zinc-600 tabular-nums transition hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
  >
    {isExpanded ? (
      <>
        折りたたむ
        <ChevronUp className="h-3 w-3" />
      </>
    ) : (
      <>
        +{hiddenTags.length}件
        <ChevronDown className="h-3 w-3" />
      </>
    )}
  </button>
)}
                    </div>
                  )}

                  {/* 本文 */}
                  <p className="mt-3 whitespace-pre-wrap rounded-xl bg-zinc-50 px-3.5 py-3 text-xs leading-relaxed text-zinc-700">
                    {review.text}
                  </p>
                </li>
              );
            })}
          </ul>
        )
      ) : favoriteCourses.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center shadow-xs">
          <p className="text-sm font-bold text-zinc-800">
            お気に入り登録した授業はまだありません
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            授業詳細ページの「お気に入り」を押すと、ここに履修登録メモ付きでまとめられます。
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex rounded-full bg-[#8e1728] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#731220]"
          >
            授業を探す
          </Link>
        </div>
      ) : (
        <ul className="space-y-3.5">
          {favoriteCourses.map((course) => (
            <FavoriteMemoCard key={course.id} course={course} />
          ))}
        </ul>
      )}

      {/* 編集用モーダル */}
      {editingReview && (
        <ReviewModal
          key={editingReview.reviewId}
          open={Boolean(editingReview)}
          mode="edit"
          courseTitle={editingReview.courseName}
          initialValues={{
            easy: editingReview.easy,
            interesting: editingReview.interesting,
            gradeScore: editingReview.gradeScore,
            tags: editingReview.tags ?? [],
            text: editingReview.text,
          }}
          onClose={() => setEditingReview(null)}
          onSubmit={handleUpdateReview}
          submitting={isPending}
        />
      )}
    </section>
  );
}