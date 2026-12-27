"use client";

import { CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { joinCircleById } from "@/app/actions/circles";

export default function AutoJoinCircle({
  circleId,
  circleName,
}: {
  circleId: number;
  circleName: string;
}) {
  const router = useRouter();
  const startedRef = useRef(false);
  const [status, setStatus] = useState<"joining" | "done" | "error">("joining");
  const [errorMessage, setErrorMessage] = useState("");

  const executeJoin = useCallback(async () => {
    try {
      await joinCircleById(circleId);
      setStatus("done");
      toast.success(`「${circleName}」に参加しました！`);
      router.refresh();
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "サークルへの参加に失敗しました",
      );
    }
  }, [circleId, circleName, router]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void executeJoin();
  }, [executeJoin]);

  if (status === "joining") {
    return (
      <div className="flex flex-col items-center gap-3 py-4 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#8e1728]" />
        <p className="text-sm font-bold text-zinc-900">
          「{circleName}」へ自動参加しています...
        </p>
        <p className="text-xs text-zinc-400">そのまま少しお待ちください</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-center">
        <p className="text-xs font-bold text-rose-700">{errorMessage}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setStatus("joining");
              setErrorMessage("");
              void executeJoin();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#8e1728] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#731220]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            もう一度参加する
          </button>
          <Link
            href="/circles"
            className="inline-flex rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
          >
            サークル一覧を見る
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 py-2 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 className="h-7 w-7" />
      </div>
      <div>
        <p className="text-base font-bold text-zinc-900">
          「{circleName}」に参加しました！
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          これから投稿する口コミが自動でサークルの進捗にカウントされます。
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Link
          href="/circles"
          className="rounded-full bg-[#8e1728] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220]"
        >
          サークル進捗を見る
        </Link>
        <Link
          href="/"
          className="rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-xs font-bold text-zinc-700 transition hover:bg-zinc-50"
        >
          授業を探して口コミを書く
        </Link>
      </div>
    </div>
  );
}