"use client";

import { useState } from "react";
import { createReview } from "@/app/actions/review";
import { type ReviewInput, ReviewModal } from "@/components/ReviewModal";

export function ReviewButton({
  courseId,
  courseTitle,
}: {
  courseId: number;
  courseTitle: string;
}) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (review: ReviewInput) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await createReview(courseId, review);
      setOpen(false);
    } catch (error) {
      console.error(error);
      alert("レビューの投稿に失敗しました。もう一度お試しください。");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="justify-self-end rounded-full bg-[#8e1728] px-5 py-2 font-bold text-white hover:bg-[#6f1422]"
      >
        レビューを投稿する
      </button>
      {open && (
        <ReviewModal
          courseTitle={courseTitle}
          onClose={() => setOpen(false)}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}