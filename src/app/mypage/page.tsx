import { desc, eq } from "drizzle-orm";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  LogIn,
  MessageSquareText,
  ThumbsUp,
  UserRound,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/auth";
import { CircleAvatar } from "@/components/CircleAvatar";
import MypageTabs, {
  type FavoriteCourseItem,
  type MyReviewItem,
} from "@/components/MypageTabs";
import { getDb } from "@/db";
import { circleMembers, courses, favorites, reviews, users } from "@/db/schema";
import {
  type CircleWithProgress,
  getAllCirclesWithProgress,
} from "@/lib/circles";

async function MypageContent() {
  const session = await auth();
  const email = session?.user?.email;
  const userImage = session?.user?.image ?? null;

  let isLoggedIn = false;
  let currentUserId: number | null = null;
  let userName = session?.user?.name ?? "ゲスト";
  let myReviews: MyReviewItem[] = [];
  let favoriteCourses: FavoriteCourseItem[] = [];
  let myCircles: CircleWithProgress[] = [];
  let totalHelpful = 0;

  if (email) {
    isLoggedIn = true;
    const db = getDb();
    const [dbUser] = await db
      .select({ id: users.id, name: users.name, email: users.email })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (dbUser) {
      currentUserId = dbUser.id;
      userName = dbUser.name || session?.user?.name || email;

      const [reviewRows, favRows, membershipRows, allCircles] =
        await Promise.all([
          db
            .select({
              reviewId: reviews.id,
              courseId: courses.id,
              courseName: courses.name,
              faculty: courses.faculty,
              day: courses.day,
              period: courses.period,
              teacher: courses.teacher,
              easy: reviews.easy,
              interesting: reviews.interesting,
              gradeScore: reviews.gradeScore,
              text: reviews.text,
              tags: reviews.tags,
              helpful: reviews.helpful,
              createdAt: reviews.createdAt,
            })
            .from(reviews)
            .innerJoin(courses, eq(reviews.courseId, courses.id))
            .where(eq(reviews.userId, dbUser.id))
            .orderBy(desc(reviews.createdAt)),
          db
            .select({
              id: courses.id,
              name: courses.name,
              faculty: courses.faculty,
              semester: courses.semester,
              day: courses.day,
              period: courses.period,
              teacher: courses.teacher,
              memo: favorites.memo,
            })
            .from(favorites)
            .innerJoin(courses, eq(favorites.courseId, courses.id))
            .where(eq(favorites.userId, dbUser.id))
            .orderBy(desc(favorites.createdAt)),
          db
            .select({ circleId: circleMembers.circleId })
            .from(circleMembers)
            .where(eq(circleMembers.userId, dbUser.id)),
          getAllCirclesWithProgress(),
        ]);

      myReviews = reviewRows.map((row) => ({
        ...row,
        gradeScore: row.gradeScore ?? 3,
        createdAt: new Date(row.createdAt).toLocaleDateString("ja-JP"),
      }));

      totalHelpful = myReviews.reduce((sum, r) => sum + (r.helpful ?? 0), 0);

      favoriteCourses = favRows.map((row) => ({
        ...row,
        memo: row.memo ?? "",
      }));

      const myCircleIdSet = new Set(membershipRows.map((m) => m.circleId));
      myCircles = allCircles.filter(
        (c) => myCircleIdSet.has(c.id) || c.leaderUserId === dbUser.id,
      );
    }
  }

  const userInitial = (userName || email || "W").trim().slice(0, 1).toUpperCase();

  return (
    <div className="flex flex-col gap-6">
      {/* プロフィールヘッダー＋ミニ統計 */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
        <div className="bg-linear-to-r from-[#8e1728]/6 via-white to-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {isLoggedIn ? (
                userImage ? (
                  <Image
                    src={userImage}
                    alt={`${userName}のアイコン`}
                    width={48}
                    height={48}
                    unoptimized
                    className="h-12 w-12 shrink-0 rounded-full border border-zinc-200/80 object-cover shadow-2xs"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#8e1728] text-base font-bold text-white shadow-2xs">
                    {userInitial}
                  </div>
                )
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fdf2f4] text-[#8e1728]">
                  <UserRound className="h-6 w-6" />
                </div>
              )}

              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-wider text-[#8e1728]">
                  MY PAGE
                </p>
                <h1 className="truncate text-lg font-bold text-zinc-900 sm:text-xl">
                  {userName}
                </h1>
                {email && (
                  <p className="truncate text-xs text-zinc-500">{email}</p>
                )}
              </div>
            </div>

            {isLoggedIn ? (
              <div className="grid w-full grid-cols-3 gap-2 sm:w-auto sm:gap-2.5">
                <div className="rounded-xl border border-zinc-200/80 bg-white/90 px-3 py-2.5 text-center shadow-2xs sm:min-w-28 sm:px-4">
                  <p className="flex items-center justify-center gap-1 whitespace-nowrap text-[10px] font-bold text-zinc-400">
                    <MessageSquareText className="h-3 w-3 shrink-0 text-[#8e1728]" />
                    <span>投稿口コミ</span>
                  </p>
                  <p className="mt-1 text-lg leading-none font-extrabold text-zinc-900 tabular-nums sm:text-xl">
                    {myReviews.length}
                    <span className="ml-0.5 text-[10px] font-semibold text-zinc-400">
                      件
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200/80 bg-white/90 px-3 py-2.5 text-center shadow-2xs sm:min-w-28 sm:px-4">
                  <p className="flex items-center justify-center gap-1 whitespace-nowrap text-[10px] font-bold text-zinc-400">
                    <ThumbsUp className="h-3 w-3 shrink-0 text-amber-500" />
                    <span>参考になった</span>
                  </p>
                  <p className="mt-1 text-lg leading-none font-extrabold text-zinc-900 tabular-nums sm:text-xl">
                    {totalHelpful}
                    <span className="ml-0.5 text-[10px] font-semibold text-zinc-400">
                      件
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200/80 bg-white/90 px-3 py-2.5 text-center shadow-2xs sm:min-w-28 sm:px-4">
                  <p className="flex items-center justify-center gap-1 whitespace-nowrap text-[10px] font-bold text-zinc-400">
                    <Bookmark className="h-3 w-3 shrink-0 text-emerald-600" />
                    <span>お気に入り</span>
                  </p>
                  <p className="mt-1 text-lg leading-none font-extrabold text-zinc-900 tabular-nums sm:text-xl">
                    {favoriteCourses.length}
                    <span className="ml-0.5 text-[10px] font-semibold text-zinc-400">
                      件
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#8e1728] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220]"
              >
                <LogIn className="h-3.5 w-3.5" />
                早稲田メールでログイン
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 所属サークルセクション（ログイン時のみ表示） */}
      {isLoggedIn && (
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900">
              <Users className="h-4 w-4 text-[#8e1728]" />
              所属サークル（{myCircles.length}）
            </h2>
            <Link
              href="/circles"
              className="inline-flex items-center gap-0.5 text-xs font-bold text-[#8e1728] hover:underline"
            >
              サークル管理・申請へ
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {myCircles.length === 0 ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 px-4 py-3">
              <p className="text-xs text-zinc-500">
                まだ所属しているサークルはありません。招待リンクから参加するか、新しく申請できます。
              </p>
              <Link
                href="/circles"
                className="shrink-0 rounded-full bg-[#8e1728] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#731220]"
              >
                サークルを見る
              </Link>
            </div>
          ) : (
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {myCircles.map((circle) => {
                const isLeader =
                  currentUserId !== null &&
                  circle.leaderUserId === currentUserId;
                return (
                  <li key={circle.id}>
                    <Link
                      href="/circles"
                      className="block rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5 transition hover:border-[#8e1728]/40 hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <CircleAvatar
                            name={circle.name}
                            iconUrl={circle.iconUrl}
                            size="sm"
                          />
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span className="truncate text-sm font-bold text-zinc-900">
                              {circle.name}
                            </span>
                            {isLeader && (
                              <span className="shrink-0 rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                代表
                              </span>
                            )}
                          </div>
                        </div>
                        {circle.status === "approved" ? (
                          circle.isAchieved ? (
                            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              達成
                            </span>
                          ) : (
                            <span className="shrink-0 rounded-full bg-[#fdf2f4] px-2 py-0.5 text-[10px] font-bold text-[#8e1728]">
                              目標まであと{circle.remainingReviews}件
                            </span>
                          )
                        ) : circle.status === "pending" ? (
                          <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                            承認待ち
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-bold text-zinc-600">
                            見送り
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-zinc-500 tabular-nums">
                          <span>メンバー {circle.memberCount}人</span>
                          <span>
                            目標口コミ数：
                            <strong className="font-bold text-zinc-800">
                              {circle.reviewCount} / {circle.targetReviews}件
                            </strong>
                            （{circle.achievementRate}%）
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80">
                          <div
                            className={`h-full rounded-full ${
                              circle.isAchieved
                                ? "bg-emerald-500"
                                : "bg-[#8e1728]"
                            }`}
                            style={{ width: `${circle.achievementRate}%` }}
                          />
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <MypageTabs
        isLoggedIn={isLoggedIn}
        myReviews={myReviews}
        favoriteCourses={favoriteCourses}
      />
    </div>
  );
}

export default function Mypage() {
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
        <MypageContent />
      </Suspense>
    </div>
  );
}