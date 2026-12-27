import { CheckCircle2, LogIn } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { signIn } from "@/auth";
import AutoJoinCircle from "@/components/AutoJoinCircle";
import { CircleAvatar } from "@/components/CircleAvatar";
import { getAllCirclesWithProgress, getCurrentDbUser } from "@/lib/circles";

async function JoinCircleContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const [user, allCircles] = await Promise.all([
    getCurrentDbUser(),
    getAllCirclesWithProgress(),
  ]);

  const circle = allCircles.find(
    (c) => c.inviteCode === code && c.status === "approved",
  );

  if (!circle) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-zinc-200/80 bg-white p-8 text-center shadow-xs">
        <h1 className="text-lg font-bold text-zinc-900">
          無効な招待リンクです
        </h1>
        <p className="mt-2 text-xs text-zinc-500">
          URLが間違っているか、まだ管理者の承認が完了していません。代表者にリンクを再確認してください。
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-full bg-zinc-900 px-5 py-2 text-xs font-bold text-white"
        >
          トップへ戻る
        </Link>
      </div>
    );
  }

  const alreadyMember = user
    ? circle.members.some((m) => m.userId === user.id)
    : false;

  return (
    <div className="mx-auto max-w-lg overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
      <div className="bg-linear-to-r from-[#8e1728]/8 via-white to-white p-6 text-center sm:p-8">
        <div className="mx-auto flex justify-center">
          <CircleAvatar
            name={circle.name}
            iconUrl={circle.iconUrl}
            size="lg"
          />
        </div>
        <p className="mt-3 text-[11px] font-bold tracking-wider text-[#8e1728]">
          CIRCLE INVITATION
        </p>
        <h1 className="mt-1 text-2xl font-bold text-zinc-900">{circle.name}</h1>
        {circle.description && (
          <p className="mt-2 text-xs text-zinc-500">{circle.description}</p>
        )}

        {/* 現在の進捗プレビュー */}
        <div className="mt-5 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-4 text-left">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-zinc-600">
              参加メンバー {circle.memberCount}人
            </span>
            <span className="text-[#8e1728] tabular-nums">
              {circle.reviewCount} / {circle.targetReviews} 件（
              {circle.achievementRate}%）
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-zinc-200">
            <div
              className="h-full rounded-full bg-[#8e1728]"
              style={{ width: `${circle.achievementRate}%` }}
            />
          </div>
        </div>

        <div className="mt-6">
          {!user ? (
            <div className="space-y-3">
              <form
                action={async () => {
                  "use server";
                  await signIn("google", { redirectTo: `/join/${code}` });
                }}
              >
                <button
                  type="submit"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#8e1728] px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#731220] active:scale-[0.99]"
                >
                  <LogIn className="h-4 w-4" />
                  早稲田アカウントでログインして自動参加
                </button>
              </form>
              <p className="text-[11px] leading-relaxed text-zinc-400">
                早稲田メール（@waseda.jp 等）でログインすると、そのまま自動で「
                {circle.name}」に追加されます。
                <br />
                ※LINEアプリ内でエラーが出る場合は、右上のメニューから Safari /
                Chrome で開いてください。
              </p>
            </div>
          ) : alreadyMember ? (
            <div className="space-y-3">
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                すでに参加済みです
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  href="/circles"
                  className="inline-flex rounded-full bg-[#8e1728] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#731220]"
                >
                  サークルページを開く
                </Link>
                <Link
                  href="/"
                  className="inline-flex rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50"
                >
                  授業を探して口コミを書く
                </Link>
              </div>
            </div>
          ) : (
            <AutoJoinCircle circleId={circle.id} circleName={circle.name} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function JoinPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <div className="py-6">
      <Suspense
        fallback={
          <div className="mx-auto h-72 max-w-lg animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
        }
      >
        <JoinCircleContent params={params} />
      </Suspense>
    </div>
  );
}