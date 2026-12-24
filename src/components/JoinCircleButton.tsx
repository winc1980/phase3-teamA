"use client";

import { UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { joinCircleByCode } from "@/app/actions/circles";

export default function JoinCircleButton({ code }: { code: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleJoin = () => {
    startTransition(async () => {
      try {
        const res = await joinCircleByCode(code);
        toast.success(`「${res.circleName}」に参加しました！`);
        router.push("/circles");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "参加に失敗しました");
      }
    });
  };

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleJoin}
      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#8e1728] px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#731220] disabled:opacity-50"
    >
      <UserPlus className="h-4 w-4" />
      {isPending ? "参加処理中..." : "このサークルチームに参加する"}
    </button>
  );
}