import { desc, eq } from "drizzle-orm";
import { ArrowLeft, LogIn, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import CirclesClient, {
  type UserNotificationItem,
} from "@/components/CirclesClient";
import { getDb } from "@/db";
import { circleMembers, notifications } from "@/db/schema";
import { getAllCirclesWithProgress, getCurrentDbUser } from "@/lib/circles";

async function CirclesContent() {
  const user = await getCurrentDbUser();

  if (!user) {
    return (
      <section className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-14 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fdf2f4] text-[#8e1728]">
          <Users className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-zinc-900">
          サークル・チーム機能
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          早稲田メールでログインすると、サークルの目標レビュー数進捗の確認や新規サークル申請ができます。
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#8e1728] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220]"
        >
          <LogIn className="h-4 w-4" />
          早稲田メールでログイン
        </Link>
      </section>
    );
  }

  const db = getDb();
  const [myMemberships, allCircles, myNotifs] = await Promise.all([
    db
      .select({ circleId: circleMembers.circleId })
      .from(circleMembers)
      .where(eq(circleMembers.userId, user.id)),
    getAllCirclesWithProgress(),
    db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, user.id))
      .orderBy(desc(notifications.createdAt))
      .limit(20),
  ]);

  const myCircleIdSet = new Set(myMemberships.map((m) => m.circleId));
  const myCircles = allCircles.filter(
    (c) => myCircleIdSet.has(c.id) || c.leaderUserId === user.id,
  );
  const searchableCircles = allCircles.filter((c) => c.status !== "rejected");

  const clientNotifications: UserNotificationItem[] = myNotifs.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    isRead: n.isRead,
    createdAt: new Date(n.createdAt).toLocaleDateString("ja-JP"),
  }));

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-linear-to-r from-[#8e1728]/6 via-white to-white p-6">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-[#8e1728]">
              CIRCLE TEAMS
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-zinc-900">
              サークルチーム・目標レビュー管理
            </h1>
            <p className="mt-1 text-xs text-zinc-500">
              招待リンクでメンバーを集め、サークルごとの目標口コミ数達成を目指しましょう（本文10文字以上の口コミがカウントされます）。
            </p>
          </div>
          {user.isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-zinc-800"
            >
              <ShieldCheck className="h-4 w-4" />
              管理者画面へ
            </Link>
          )}
        </div>
      </section>

      <CirclesClient
        currentUserId={user.id}
        myCircles={myCircles}
        searchableCircles={searchableCircles}
        notifications={clientNotifications}
      />
    </div>
  );
}

export default function CirclesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          トップページに戻る
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-28 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
            <div className="h-72 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
          </div>
        }
      >
        <CirclesContent />
      </Suspense>
    </div>
  );
}