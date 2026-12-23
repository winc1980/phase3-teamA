"use client";

import { Flame, Plus, RotateCcw, Sparkles, Tag, X } from "lucide-react";
import { useState } from "react";
import { Hearts } from "@/components/hearts";
import { Stars } from "@/components/stars";
import { TAG_CATEGORIES } from "@/data/course-tags";

export type ReviewInput = {
  easy: number;
  interesting: number;
  tags: string[];
  text: string;
};

type ReviewModalProps = {
  open: boolean;
  courseTitle: string;
  onClose: () => void;
  onSubmit: (review: ReviewInput) => void;
  submitting?: boolean;
};

const MAX_TAGS = 6;
const MAX_TEXT_LENGTH = 500;
const SCORE_OPTIONS = [1, 2, 3, 4, 5] as const;

const EASY_LABELS: Record<number, string> = {
  1: "かなり大変",
  2: "やや大変",
  3: "ふつう",
  4: "取りやすい",
  5: "かなり楽単",
};

const INTERESTING_LABELS: Record<number, string> = {
  1: "退屈だった",
  2: "やや退屈",
  3: "ふつう",
  4: "面白い",
  5: "めちゃくちゃ面白い",
};

const TEMPLATE_CHIPS = [
  "【試験・評価】",
  "【出席・課題】",
  "【授業の雰囲気】",
  "【アドバイス】",
];

export function ReviewModal({
  open,
  courseTitle,
  onClose,
  onSubmit,
  submitting = false,
}: ReviewModalProps) {
  const [easy, setEasy] = useState<number>(3);
  const [interesting, setInteresting] = useState<number>(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [text, setText] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const toggleTag = (tag: string) => {
    setError(null);
    setSelectedTags((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((t) => t !== tag);
      }
      if (prev.length >= MAX_TAGS) {
        setError(`タグは最大${MAX_TAGS}個まで選択できます。`);
        return prev;
      }
      return [...prev, tag];
    });
  };

  const appendTemplate = (heading: string) => {
    setError(null);
    setText((prev) => {
      const prefix = prev.trim() ? `${prev.trimEnd()}\n` : "";
      const next = `${prefix}${heading}`;
      return next.slice(0, MAX_TEXT_LENGTH);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("口コミ本文を入力してください。");
      return;
    }
    setError(null);
    onSubmit({
      easy,
      interesting,
      tags: selectedTags,
      text: text.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl">
        {/* ヘッダー */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-100 bg-gradient-to-r from-[#8e1728]/[0.06] to-white px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wider text-[#8e1728]">
              REVIEW POST
            </p>
            <h2
              id="review-modal-title"
              className="truncate text-base font-bold text-zinc-900 sm:text-lg"
            >
              {courseTitle}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              3ステップでかんたん投稿（所要時間：約1分）
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* フォーム本体 */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-6 overflow-y-auto px-5 py-5"
        >
          {/* STEP 1：スコア評価 */}
          <div className="space-y-4 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8e1728] text-[11px] font-bold text-white">
                1
              </span>
              <p className="text-xs font-bold text-zinc-900">
                授業の評価を選ぶ（1〜5）
              </p>
            </div>

            {/* 楽単度 */}
            <div className="space-y-2 rounded-xl border border-amber-200/60 bg-white p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  楽単度（単位の取りやすさ）
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-800 tabular-nums">
                  <Stars rating={easy} size={14} />
                  {easy}.0
                  <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] text-amber-700">
                    {EASY_LABELS[easy]}
                  </span>
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {SCORE_OPTIONS.map((num) => {
                  const active = easy === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setEasy(num)}
                      className={`h-9 cursor-pointer rounded-lg border text-xs font-bold transition-all ${
                        active
                          ? "border-amber-500 bg-amber-500 text-white shadow-2xs"
                          : "border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-amber-400/60 hover:bg-amber-50/60"
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* おもしろさ */}
            <div className="space-y-2 rounded-xl border border-rose-200/60 bg-white p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700">
                  <Flame className="h-3.5 w-3.5" />
                  おもしろさ（内容の充実度）
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-800 tabular-nums">
                  <Hearts rating={interesting} size={14} />
                  {interesting}.0
                  <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] text-rose-700">
                    {INTERESTING_LABELS[interesting]}
                  </span>
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {SCORE_OPTIONS.map((num) => {
                  const active = interesting === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setInteresting(num)}
                      className={`h-9 cursor-pointer rounded-lg border text-xs font-bold transition-all ${
                        active
                          ? "border-[#8e1728] bg-[#8e1728] text-white shadow-2xs"
                          : "border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-[#8e1728]/40 hover:bg-[#fdf2f4]"
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* STEP 2：カテゴリ別タグ選択 */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8e1728] text-[11px] font-bold text-white">
                  2
                </span>
                <p className="inline-flex items-center gap-1 text-xs font-bold text-zinc-900">
                  <Tag className="h-3.5 w-3.5 text-[#8e1728]" />
                  当てはまる特徴タグを選ぶ（任意）
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-zinc-500 tabular-nums">
                  {selectedTags.length}/{MAX_TAGS}個
                </span>
                {selectedTags.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedTags([])}
                    className="inline-flex cursor-pointer items-center gap-0.5 text-[11px] font-semibold text-[#8e1728] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    クリア
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-zinc-200/80 bg-zinc-50/40 p-3.5">
              {TAG_CATEGORIES.map((category) => (
                <div key={category.label} className="space-y-1.5">
                  <p className="text-[11px] font-bold text-zinc-400">
                    {category.label}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {category.tags.map((tag) => {
                      const isSelected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          aria-pressed={isSelected}
                          className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-semibold transition-all active:scale-95 ${
                            isSelected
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

          {/* STEP 3：口コミ本文 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8e1728] text-[11px] font-bold text-white">
                  3
                </span>
                <label
                  htmlFor="review-text"
                  className="text-xs font-bold text-zinc-900"
                >
                  口コミ本文 <span className="text-[#8e1728]">*</span>
                </label>
              </div>
              <span className="text-[11px] text-zinc-400 tabular-nums">
                {text.length}/{MAX_TEXT_LENGTH}文字
              </span>
            </div>

            {/* 書き出しアシストボタン */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-zinc-400">見出しを挿入:</span>
              {TEMPLATE_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => appendTemplate(chip)}
                  className="inline-flex cursor-pointer items-center gap-0.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 transition hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
                >
                  <Plus className="h-3 w-3" />
                  {chip}
                </button>
              ))}
            </div>

            <textarea
              id="review-text"
              rows={4}
              maxLength={MAX_TEXT_LENGTH}
              value={text}
              onChange={(e) => {
                setError(null);
                setText(e.target.value);
              }}
              placeholder="例：期末テストは持ち込み可で、過去問と似た問題が多めでした。出席は毎回Moodleで小テストを提出する形式です。"
              className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-sm leading-relaxed text-zinc-800 placeholder-zinc-400 transition-all focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
              {error}
            </p>
          )}

          {/* フッターボタン */}
          <div className="flex items-center justify-end gap-2.5 border-t border-zinc-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-zinc-600 transition hover:bg-zinc-50 disabled:opacity-50"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-xl bg-[#8e1728] px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220] disabled:opacity-50"
            >
              {submitting ? "投稿中..." : "口コミを投稿する"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}