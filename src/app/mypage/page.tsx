import { desc, eq } from "drizzle-orm";
import { Bookmark, LogIn, Mail, MessageSquareText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/auth";
import MypageTabs, {
  type FavoriteCourseItem,
  type MyReviewItem,
} from "@/components/MypageTabs";
import { getDb } from "@/db";
import { courses, favorites, reviews, users } from "@/db/schema";

let myReviews: MyReviewItem[] = [];
  let favoriteCourses: FavoriteCourseItem[] = [];

  if (user?.email) {
    const db = getDb();
    const [dbUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, user.email))
      .limit(1);

    if (dbUser) {
      const [reviewRows, favRows] = await Promise.all([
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
            day: courses.day,
            period: courses.period,
            teacher: courses.teacher,
          })
          .from(favorites)
          .innerJoin(courses, eq(favorites.courseId, courses.id))
          .where(eq(favorites.userId, dbUser.id))
          .orderBy(desc(favorites.createdAt)),
      ]);

      myReviews = reviewRows.map((row) => ({
        ...row,
        createdAt: new Intl.DateTimeFormat("ja-JP", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(row.createdAt),
      }));

      favoriteCourses = favRows;
    }
  }

async function MypageContent() {
  const session = await auth();
  const user = session?.user;

  let myReviews: MyReviewItem[] = [];

  if (user?.email) {
    const db = getDb();
    const [dbUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, user.email))
      .limit(1);

    if (dbUser) {
      const rows = await db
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
          text: reviews.text,
          tags: reviews.tags,
          helpful: reviews.helpful,
          createdAt: reviews.createdAt,
        })
        .from(reviews)
        .innerJoin(courses, eq(reviews.courseId, courses.id))
        .where(eq(reviews.userId, dbUser.id))
        .orderBy(desc(reviews.createdAt));

      myReviews = rows.map((row) => ({
        ...row,
        createdAt: new Intl.DateTimeFormat("ja-JP", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(row.createdAt),
      }));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* プロフィールカード */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
        <div className="bg-gradient-to-r from-[#8e1728]/[0.06] via-white to-white p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              {user?.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? "プロフィール写真"}
                  width={56}
                  height={56}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 shrink-0 rounded-full border-2 border-white object-cover shadow-xs ring-1 ring-zinc-200"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#8e1728] text-lg font-bold text-white shadow-xs">
                  {(user?.name ?? user?.email ?? "W").slice(0, 1).toUpperCase()}
                </div>
              )}

              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-wider text-[#8e1728]">
                  MY PAGE
                </p>
                {user ? (
                  <>
                    <h1 className="truncate text-lg font-bold tracking-tight text-zinc-900 sm:text-xl">
                      {user.name ?? "早稲田ユーザー"}
                    </h1>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-zinc-500">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      {user.email}
                    </p>
                  </>
                ) : (
                  <>
                    <h1 className="text-lg font-bold tracking-tight text-zinc-900 sm:text-xl">
                      ゲストユーザー
                    </h1>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      早稲田メールでログインすると、口コミやお気に入りを管理できます
                    </p>
                  </>
                )}
              </div>
            </div>

            {user ? (
              <div className="flex items-center gap-2.5 self-start sm:self-center">
                <div className="flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-white px-3.5 py-2">
                  <MessageSquareText className="h-4 w-4 text-[#8e1728]" />
                  <div>
                    <p className="text-[10px] font-semibold text-zinc-400">
                      投稿数
                    </p>
                    <p className="text-sm leading-none font-bold text-zinc-900 tabular-nums">
                      {myReviews.length}件
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-white px-3.5 py-2">
                  <Bookmark className="h-4 w-4 text-[#8e1728]" />
                  <div>
                    <p className="text-[10px] font-semibold text-zinc-400">
                      お気に入り
                    </p>
                    <p className="text-sm leading-none font-bold text-zinc-900 tabular-nums">
                      {favoriteCourses.length}件
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-[#8e1728] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220] sm:self-center"
              >
                <LogIn className="h-3.5 w-3.5" />
                早稲田メールでログイン
              </Link>
            )}
          </div>
        </div>
      </section>

      <MypageTabs
        isLoggedIn={Boolean(user)}
        myReviews={myReviews}
        favoriteCourses={favoriteCourses}
      />
    </div>
  );
}

export default function Mypage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-28 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
          <div className="h-64 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
        </div>
      }
    >
      <MypageContent />
    </Suspense>
  );
}