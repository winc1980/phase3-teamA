"use client";

import { PenLine } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createReview } from "@/app/actions/review";
import { type ReviewInput, ReviewModal } from "@/components/ReviewModal";
import { Button } from "@/components/ui/button";

type ReviewButtonProps = {
  courseId: number;
  courseTitle: string;
};

export function ReviewButton({ courseId, courseTitle }: ReviewButtonProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (input: ReviewInput) => {
    startTransition(async () => {
      try {
        await createReview(courseId, input);
        toast.success("口コミを投稿しました！");
        setOpen(false);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "投稿に失敗しました。ログイン状態を確認してください";
        toast.error(message);
      }
    });
  };

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        className="cursor-pointer rounded-full bg-[#8e1728] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220] active:scale-[0.98]"
      >
        <PenLine className="mr-1.5 h-3.5 w-3.5" />
        レビューを投稿する
      </Button>

      {open && (
        <ReviewModal
          open={open}
          courseTitle={courseTitle}
          onClose={() => setOpen(false)}
          onSubmit={handleSubmit}
          submitting={isPending}
        />
      )}
    </>
  );
}