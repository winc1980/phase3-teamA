"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type CourseQuickActionsProps = {
  courseCode: string;
  syllabusUrl?: string;
};

export default function CourseQuickActions({
  courseCode,
  syllabusUrl = "https://www.wsl.waseda.jp/syllabus/JAA101.php",
}: CourseQuickActionsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(courseCode);
      setCopied(true);
      toast.success(`科目コード「${courseCode}」をコピーしました`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("コピーに失敗しました");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 shadow-2xs transition-all hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728] active:scale-[0.98]"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-600" />
        ) : (
          <Copy className="h-3.5 w-3.5 text-zinc-400" />
        )}
        <span className="font-mono tabular-nums">{courseCode}</span>
        <span className="text-[11px] text-zinc-400">
          {copied ? "コピー済み" : "コピー"}
        </span>
      </button>

      <a
        href={syllabusUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 shadow-2xs transition-all hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
      >
        <ExternalLink className="h-3.5 w-3.5 text-[#8e1728]" />
        公式シラバスを開く
      </a>
    </div>
  );
}