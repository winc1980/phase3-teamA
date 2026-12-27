"use client";

import {
  Calendar,
  ClipboardList,
  Crown,
  Flame,
  Plus,
  RotateCcw,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { useState } from "react";
import { Crowns } from "@/components/crowns";
import { Hearts } from "@/components/hearts";
import { Stars } from "@/components/stars";
import { EXTRA_FEATURE_TAGS, MILESTONE_SPEC_ROWS } from "@/data/course-tags";

export type ReviewInput = {
  easy: number;
  interesting: number;
  gradeScore: number;
  takenYear?: number;
  tags: string[];
  text: string;
};

type ReviewModalProps = {
  open: boolean;
  courseTitle: string;
  onClose: () => void;
  onSubmit: (review: ReviewInput) => void;
  submitting?: boolean;
  mode?: "create" | "edit";
  initialValues?: ReviewInput;
};

type SpecKey = (typeof MILESTONE_SPEC_ROWS)[number]["key"];
type SpecSelections = Partial<Record<SpecKey, string>>;

const MAX_TEXT_LENGTH = 500;
const SCORE_OPTIONS = [1, 2, 3, 4, 5] as const;
const DEFAULT_TAKEN_YEAR = 2026;

const TAKEN_YEAR_OPTIONS = [
  { value: 2026, label: "2026年度" },
  { value: 2025, label: "2025年度" },
  { value: 2024, label: "2024年度" },
  { value: 2023, label: "2023年度以前" },
] as const;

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
  5: "すごく面白い",
};

const GRADE_SCORE_LABELS: Record<number, string> = {
  1: "かなり渋い",
  2: "やや渋い",
  3: "ふつう",
  4: "好成績狙える",
  5: "A+狙いやすい",
};

const TEMPLATE_CHIPS = [
  "【試験・成績評価】",
  "【出欠・課題・レポート】",
  "【プレゼン・授業の雰囲気】",
  "【抽選倍率・教科書】",
];

function parseInitialTags(tags: string[] = []): {
  specs: SpecSelections;
  extras: string[];
} {
  const specs: SpecSelections = {};
  const used = new Set<string>();

  for (const row of MILESTONE_SPEC_ROWS) {
    const matched = row.options.find((opt) => tags.includes(opt));
    if (matched) {
      specs[row.key] = matched;
      used.add(matched);
    }
  }

  const extras = tags.filter(
    (t) =>
      !used.has(t) && (EXTRA_FEATURE_TAGS as readonly string[]).includes(t),
  );

  return { specs, extras };
}

export function ReviewModal({
  open,
  courseTitle,
  onClose,
  onSubmit,
  submitting = false,
  mode = "create",
  initialValues,
}: ReviewModalProps) {
  const initialParsed = parseInitialTags(initialValues?.tags);

  const [takenYear, setTakenYear] = useState<number>(
    initialValues?.takenYear ?? DEFAULT_TAKEN_YEAR,
  );
  const [easy, setEasy] = useState<number>(initialValues?.easy ?? 3);
  const [interesting, setInteresting] = useState<number>(
    initialValues?.interesting ?? 3,
  );
  const [gradeScore, setGradeScore] = useState<number>(
    initialValues?.gradeScore ?? 3,
  );
  const [specs, setSpecs] = useState<SpecSelections>(initialParsed.specs);
  const [extraTags, setExtraTags] = useState<string[]>(initialParsed.extras);
  const [text, setText] = useState<string>(initialValues?.text ?? "");
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const isEdit = mode === "edit";
  const selectedSpecCount = Object.values(specs).filter(Boolean).length;

  const toggleSpec = (key: SpecKey, option: string) => {
    setError(null);
    setSpecs((prev) => {
      const nextValue = prev[key] === option ? undefined : option;
      const next: SpecSelections = { ...prev, [key]: nextValue };
      // 「テストなし」を選んだ場合は持ち込み行を自動クリア
      if (key === "exam" && nextValue === "テストなし") {
        next.bringIn = undefined;
      }
      return next;
    });
  };

  const toggleExtraTag = (tag: string) => {
    setError(null);
    setExtraTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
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

    const specTags = MILESTONE_SPEC_ROWS.map((row) => specs[row.key]).filter(
      (v): v is string => Boolean(v),
    );

    onSubmit({
      easy,
      interesting,
      gradeScore,
      takenYear,
      tags: Array.from(new Set([...specTags, ...extraTags])),
      text: text.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="flex h-[100dvh] w-full max-w-2xl flex-col overflow-hidden bg-white shadow-xl sm:h-auto sm:max-h-[92vh] sm:rounded-2xl sm:border sm:border-zinc-200">
        {/* ヘッダー */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-zinc-100 bg-linear-to-r from-[#8e1728]/6 to-white px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wider text-[#8e1728]">
              {isEdit ? "EDIT REVIEW" : "REVIEW POST"}
            </p>
            <h2
              id="review-modal-title"
              className="truncate text-base font-bold text-zinc-900 sm:text-lg"
            >
              {courseTitle}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {isEdit
                ? "投稿した口コミの内容を修正して保存できます"
                : "項目ごとにタップするだけで簡単に投稿できます"}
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

        {/* フォーム（スクロール領域＋下部固定フッター） */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:space-y-6 sm:px-5 sm:py-5">
            {/* STEP 1：受講年度＆3軸の5段階評価 */}
            <div className="space-y-3 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5 sm:p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8e1728] text-[11px] font-bold text-white">
                  1
                </span>
                <p className="text-xs font-bold text-zinc-900">
                  受講年度と授業の評価を選ぶ（1〜5）
                </p>
              </div>

              {/* 受講年度セレクト */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-white px-3 py-2.5 sm:px-3.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                  <Calendar className="h-3.5 w-3.5 text-[#8e1728]" />
                  受講年度
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TAKEN_YEAR_OPTIONS.map((opt) => {
                    const active = takenYear === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setTakenYear(opt.value)}
                        aria-pressed={active}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-bold transition sm:py-1 ${
                          active
                            ? "border-[#8e1728] bg-[#8e1728] text-white shadow-2xs"
                            : "border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {/* 楽単度 */}
                <div className="space-y-2 rounded-xl border border-amber-200/70 bg-white p-3.5">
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
                    {SCORE_OPTIONS.map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setEasy(num)}
                        className={`h-10 cursor-pointer rounded-lg border text-sm font-bold transition-all sm:h-8 sm:text-xs ${
                          easy === num
                            ? "border-amber-500 bg-amber-500 text-white shadow-2xs"
                            : "border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-amber-400/60 hover:bg-amber-50/60"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                {/* おもしろさ・内容 */}
                <div className="space-y-2 rounded-xl border border-rose-200/70 bg-white p-3.5">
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
                    {SCORE_OPTIONS.map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setInteresting(num)}
                        className={`h-10 cursor-pointer rounded-lg border text-sm font-bold transition-all sm:h-8 sm:text-xs ${
                          interesting === num
                            ? "border-[#8e1728] bg-[#8e1728] text-white shadow-2xs"
                            : "border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-[#8e1728]/40 hover:bg-[#fdf2f4]"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 取得成績のよさ */}
                <div className="space-y-2 rounded-xl border border-emerald-200/70 bg-white p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                      <Crown className="h-3.5 w-3.5" />
                      取得成績のよさ（GPAの上げやすさ）
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-800 tabular-nums">
                      <Crowns rating={gradeScore} size={14} />
                      {gradeScore}.0
                      <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] text-emerald-700">
                        {GRADE_SCORE_LABELS[gradeScore]}
                      </span>
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {SCORE_OPTIONS.map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setGradeScore(num)}
                        className={`h-10 cursor-pointer rounded-lg border text-sm font-bold transition-all sm:h-8 sm:text-xs ${
                          gradeScore === num
                            ? "border-emerald-600 bg-emerald-600 text-white shadow-2xs"
                            : "border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-emerald-400/60 hover:bg-emerald-50/60"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* STEP 2：マイルストーン風の授業スペック表 */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8e1728] text-[11px] font-bold text-white">
                    2
                  </span>
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                    <ClipboardList className="h-3.5 w-3.5 text-[#8e1728]" />
                    授業データ（当てはまる項目だけ選択・任意）
                  </p>
                </div>
                {selectedSpecCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setSpecs({})}
                    className="inline-flex cursor-pointer items-center gap-0.5 text-[11px] font-semibold text-[#8e1728] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    すべて解除
                  </button>
                )}
              </div>

              <div className="divide-y divide-zinc-200/70 overflow-hidden rounded-xl border border-zinc-200/80 bg-white">
                {MILESTONE_SPEC_ROWS.map((row) => {
                  if (row.key === "bringIn" && specs.exam === "テストなし") {
                    return null;
                  }
                  const currentValue = specs[row.key];

                  return (
                    <div
                      key={row.key}
                      className="flex flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:gap-3"
                    >
                      <span className="w-28 shrink-0 text-xs font-bold text-zinc-700">
                        {row.label}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {row.options.map((opt) => {
                          const active = currentValue === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleSpec(row.key, opt)}
                              aria-pressed={active}
                              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all active:scale-95 sm:py-1 ${
                                active
                                  ? "border-[#8e1728] bg-[#8e1728] text-white shadow-2xs"
                                  : "border-zinc-200 bg-zinc-50/70 text-zinc-600 hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* STEP 3：その他の特徴タグ */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8e1728] text-[11px] font-bold text-white">
                  3
                </span>
                <p className="inline-flex items-center gap-1 text-xs font-bold text-zinc-900">
                  <Tag className="h-3.5 w-3.5 text-[#8e1728]" />
                  その他の特徴（複数選択OK・任意）
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-3">
                {EXTRA_FEATURE_TAGS.map((tag) => {
                  const active = extraTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleExtraTag(tag)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 sm:py-1 ${
                        active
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

            {/* STEP 4：口コミ本文 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8e1728] text-[11px] font-bold text-white">
                    4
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

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-zinc-400">見出しを挿入:</span>
                {TEMPLATE_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => appendTemplate(chip)}
                    className="inline-flex cursor-pointer items-center gap-0.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-medium text-zinc-600 transition hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728] sm:py-0.5"
                  >
                    <Plus className="h-3 w-3" />
                    {chip}
                  </button>
                ))}
              </div>

              {/* iPhone自動ズーム防止のためスマホは text-base（16px） */}
              <textarea
                id="review-text"
                rows={4}
                maxLength={MAX_TEXT_LENGTH}
                value={text}
                onChange={(e) => {
                  setError(null);
                  setText(e.target.value);
                }}
                placeholder="例：期末テストはレジュメ持込可で、過去問と傾向が似ていました。出席はMoodleの小テストのみ。2次登録で通りました。"
                className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-base leading-relaxed text-zinc-800 placeholder-zinc-400 transition-all focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none sm:text-sm"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                {error}
              </p>
            )}
          </div>

          {/* 常時下部固定のフッターボタン */}
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-zinc-100 bg-white px-4 pt-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:px-5 sm:py-3.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-10 flex-1 cursor-pointer rounded-xl border border-zinc-200 bg-white px-4 text-xs font-bold text-zinc-600 transition hover:bg-zinc-50 disabled:opacity-50 sm:h-9 sm:flex-none"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 flex-[2] cursor-pointer rounded-xl bg-[#8e1728] px-5 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220] disabled:opacity-50 sm:h-9 sm:flex-none"
            >
              {submitting
                ? isEdit
                  ? "更新中..."
                  : "投稿中..."
                : isEdit
                  ? "変更を保存する"
                  : "口コミを投稿する"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}