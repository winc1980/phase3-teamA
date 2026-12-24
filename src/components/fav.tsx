"use client";

import { Bookmark } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { toggleFavorite } from "@/app/actions/interactions";

type FavButtonProps = {
  courseId: number;
  initialFavorited?: boolean;
};

export default function FavButton({
  courseId,
  initialFavorited = false,
}: FavButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    const next = !favorited;
    setFavorited(next);

    startTransition(async () => {
      try {
        const res = await toggleFavorite(courseId);
        if (!res.ok) {
          setFavorited(!next);
          toast.error(res.error);
          return;
        }
        setFavorited(res.favorited);
        toast.success(
          res.favorited
            ? "お気に入りに登録しました"
            : "お気に入りから削除しました",
        );
      } catch {
        setFavorited(!next);
        toast.error("通信エラーが発生しました");
      }
    });
  };

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleToggle}
      aria-pressed={favorited}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition active:scale-[0.98] disabled:opacity-50 ${
        favorited
    ? "border-[#8e1728]/35 bg-[#fdf2f4] text-[#8e1728] hover:bg-[#fce7eb]"
    : "border-zinc-200 bg-white text-zinc-700 hover:border-[#8e1728]/40 hover:bg-[#fdf2f4]/50 hover:text-[#8e1728]"
  }`}
    >
      <Bookmark
        className={`h-4 w-4 ${favorited ? "fill-current" : ""}`}
      />
      <span>{favorited ? "お気に入り済み" : "お気に入り"}</span>
    </button>
  );
}