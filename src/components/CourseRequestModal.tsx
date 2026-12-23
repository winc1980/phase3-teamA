"use client";

import { Loader2, PlusCircle, Send } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { submitCourseRequest } from "@/app/actions/interactions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function CourseRequestModal() {
  const [open, setOpen] = useState(false);
  const [courseName, setCourseName] = useState("");
  const [teacher, setTeacher] = useState("");
  const [faculty, setFaculty] = useState("基幹理工学部");
  const [memo, setMemo] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName.trim()) {
      toast.error("授業名を入力してください");
      return;
    }

    startTransition(async () => {
      try {
        const res = await submitCourseRequest({
          courseName,
          teacher,
          faculty,
          memo,
        });

        if (!res.ok) {
          toast.error(res.error);
          return;
        }

        toast.success(`「${courseName.trim()}」の追加リクエストを保存しました！`);
        setCourseName("");
        setTeacher("");
        setMemo("");
        setOpen(false);
      } catch {
        toast.error("送信中にエラーが発生しました");
      }
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-600 transition-colors hover:border-[#8e1728]/40 hover:bg-[#fdf2f4] hover:text-[#8e1728]"
      >
        <PlusCircle className="h-3.5 w-3.5 text-[#8e1728]" />
        見つからない授業をリクエスト
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-zinc-900">
              未登録授業の追加リクエスト
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500">
              検索に出てこない新設科目や専門科目があれば教えてください。確認後に追加します。
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="mt-2 space-y-4">
            <div>
              <label
                htmlFor="req-course-name"
                className="mb-1 block text-xs font-bold text-zinc-700"
              >
                授業名 <span className="text-[#8e1728]">*</span>
              </label>
              <input
                id="req-course-name"
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="例：情報セキュリティ特論"
                className="h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="req-teacher"
                  className="mb-1 block text-xs font-bold text-zinc-700"
                >
                  担当教員名
                </label>
                <input
                  id="req-teacher"
                  type="text"
                  value={teacher}
                  onChange={(e) => setTeacher(e.target.value)}
                  placeholder="例：早稲田 太郎"
                  className="h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="req-faculty"
                  className="mb-1 block text-xs font-bold text-zinc-700"
                >
                  設置学部
                </label>
                <select
                  id="req-faculty"
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
                >
                  <option>政治経済学部</option>
                  <option>法学部</option>
                  <option>商学部</option>
                  <option>基幹理工学部</option>
                  <option>創造理工学部</option>
                  <option>先進理工学部</option>
                  <option>オープン科目</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="req-memo"
                className="mb-1 block text-xs font-bold text-zinc-700"
              >
                シラバスURL・補足（任意）
              </label>
              <textarea
                id="req-memo"
                rows={3}
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="曜日時限やシラバスURLなどがあれば入力してください"
                className="w-full rounded-xl border border-zinc-200 p-3 text-sm focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setOpen(false)}
                className="rounded-xl"
              >
                キャンセル
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="rounded-xl font-bold"
              >
                {isPending ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                )}
                {isPending ? "送信中..." : "リクエストを送る"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}