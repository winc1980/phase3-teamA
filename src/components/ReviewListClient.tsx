"use client";

import {
  ArrowUpDown,
  Calendar,
  MessageSquareText,
  ShieldCheck,
  ThumbsUp,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { toggleReviewHelpful } from "@/app/actions/interactions";
import { Crowns } from "@/components/crowns";
import { Hearts } from "@/components/hearts";
import { ReportButton } from "@/components/ReportButton";
import { Stars } from "@/components/stars";

export type DetailReviewItem = {
  id: number;
  easy: number;
  interesting: number;
  gradeScore?: number;
  takenYear?: number | null;
  tags: string[];
  text: string;
  helpful: number;
  createdAt: string;
  termLabel: string;
  verified: boolean;
};

type SortKey = "newest" | "helpful" | "easy";

function formatTakenLabel(review: DetailReviewItem): string {
  if (review.takenYear) {
    return review.takenYear <= 2023
      ? "2023年度以前受講"
      : `${review.takenYear}年度受講`;
  }
  return `${review.termLabel} 受講`;
}

export default function ReviewListClient({
  courseId,
  reviews,
  initialLikedIds,
}: {
  courseId: number;
  reviews: DetailReviewItem[];
  initialLikedIds: number[];
}) {
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [likedIds, setLikedIds] = useState<number[]>(initialLikedIds);
  const [helpfulMap, setHelpfulMap] = useState<Record<number, number>>(() =>
    Object.fromEntries(reviews.map((r) => [r.id, r.helpful])),
  );
  const [pendingIds, setPendingIds] = useState<number[]>([]);

  const handleToggleLike = async (reviewId: number) => {
    if (pendingIds.includes(reviewId)) return;

    const wasLiked = likedIds.includes(reviewId);
    const prevCount = helpfulMap[reviewId] ?? 0;

    // 楽観的更新（押した瞬間に反応させる）
    setPendingIds((prev) => [...prev, reviewId]);
    setLikedIds((prev) =>
      wasLiked ? prev.filter((id) => id !== reviewId) : [...prev, reviewId],
    );
    setHelpfulMap((prev) => ({
      ...prev,
      [reviewId]: Math.max(prevCount + (wasLiked ? -1 : 1), 0),
    }));

    try {
      const res = await toggleReviewHelpful(reviewId, courseId);

      if (!res.ok) {
        setLikedIds((prev) =>
          wasLiked ? [...prev, reviewId] : prev.filter((id) => id !== reviewId),
        );
        setHelpfulMap((prev) => ({ ...prev, [reviewId]: prevCount }));
        toast.error(res.error);
        return;
      }

      setLikedIds((prev) =>
        res.liked
          ? Array.from(new Set([...prev, reviewId]))
          : prev.filter((id) => id !== reviewId),
      );
      setHelpfulMap((prev) => ({ ...prev, [reviewId]: res.helpful }));
    } catch {
      setLikedIds((prev) =>
        wasLiked ? [...prev, reviewId] : prev.filter((id) => id !== reviewId),
      );
      setHelpfulMap((prev) => ({ ...prev, [reviewId]: prevCount }));
      toast.error("通信エラーが発生しました");
    } finally {
      setPendingIds((prev) => prev.filter((id) => id !== reviewId));
    }
  };

  const sortedReviews = useMemo(() => {
    return [...reviews].sort((a, b) => {
      if (sortBy === "helpful") {
        return (
          (helpfulMap[b.id] ?? b.helpful) - (helpfulMap[a.id] ?? a.helpful) ||
          b.id - a.id
        );
      }
      if (sortBy === "easy") {
        return b.easy - a.easy || b.id - a.id;
      }
      return b.id - a.id;
    });
  }, [reviews, sortBy, helpfulMap]);

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white px-6 py-14 text-center shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
          <MessageSquareText className="h-6 w-6" />
        </div>
        <p className="mt-4 text-sm font-bold text-zinc-900">
          まだレビューが投稿されていません
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          この授業を履修したことがあれば、最初の口コミを投稿してみませんか？
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* 並び替えコントロール */}
      <div className="flex items-center justify-end gap-2 px-1">
        <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
        <div className="inline-flex rounded-xl border border-zinc-200/80 bg-zinc-100/90 p-0.5 text-xs font-semibold">
          {[
            { id: "newest" as const, label: "新着順" },
            { id: "helpful" as const, label: "参考になった順" },
            { id: "easy" as const, label: "楽単度順" },
          ].map((option) => {
            const active = sortBy === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setSortBy(option.id)}
                className={`cursor-pointer rounded-lg px-3 py-1 transition-all ${
                  active
                    ? "bg-white text-[#8e1728] shadow-2xs"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* レビューカード一覧 */}
      <ul className="space-y-3.5">
        {sortedReviews.map((review) => {
          const isLiked = likedIds.includes(review.id);
          const isPending = pendingIds.includes(review.id);
          const displayHelpful = helpfulMap[review.id] ?? review.helpful;

          return (
            <li
              key={review.id}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-colors hover:border-zinc-300"
            >
              {/* メタ行 */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-bold text-zinc-700">
                    <Calendar className="h-3 w-3 text-zinc-400" />
                    {formatTakenLabel(review)}
                  </span>
                  {review.verified && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      履修確認済み
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-zinc-400 tabular-nums">
                    {review.createdAt}
                  </span>
                  <ReportButton />
                </div>
              </div>

              {/* スコア */}
              <div className="flex flex-wrap items-center gap-2.5 text-sm">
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
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50/80 px-2.5 py-1">
                  <span className="text-[11px] font-semibold text-emerald-700">
                    成績
                  </span>
                  <Crowns rating={review.gradeScore ?? 3} size={14} />
                  <span className="font-bold text-zinc-900 tabular-nums">
                    {(review.gradeScore ?? 3).toFixed(1)}
                  </span>
                </div>
              </div>

              {/* タグ */}
              {review.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {review.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/?q=${encodeURIComponent(tag)}`}
                      className="rounded-full bg-[#fdf2f4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8e1728] transition hover:bg-[#8e1728] hover:text-white"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}

              {/* 本文 */}
              <p className="mt-3.5 whitespace-pre-wrap text-sm leading-relaxed text-zinc-700">
                {review.text}
              </p>

              {/* 参考になったボタン */}
              <div className="mt-4 flex justify-end border-t border-zinc-100 pt-3">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggleLike(review.id)}
                  aria-pressed={isLiked}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.98] disabled:opacity-70 ${
                    isLiked
                      ? "border-[#8e1728] bg-[#8e1728] text-white shadow-xs"
                      : "border-zinc-200 bg-zinc-50/80 text-zinc-600 hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>参考になった</span>
                  <span className="font-bold tabular-nums">
                    {displayHelpful}
                  </span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}