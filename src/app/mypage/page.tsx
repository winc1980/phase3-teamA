import { desc, eq } from "drizzle-orm";
import { ArrowLeft, LogIn, UserRound } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/auth";
import MypageTabs, {
  type FavoriteCourseItem,
  type MyReviewItem,
} from "@/components/MypageTabs";
import { getDb } from "@/db";
import { courses, favorites, reviews, users } from "@/db/schema";

async function MypageContent() {
  const session = await auth();
  const email = session?.user?.email;

  let isLoggedIn = false;
  let userName = session?.user?.name ?? "ゲスト";
  let myReviews: MyReviewItem[] = [];
  let favoriteCourses: FavoriteCourseItem[] = [];

  if (email) {
    isLoggedIn = true;
    const db = getDb();
    const [dbUser] = await db
      .select({ id: users.id, name: users.name, email: users.email })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (dbUser) {
      userName = dbUser.name || session?.user?.name || email;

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
      ]);

      myReviews = reviewRows.map((row) => ({
        ...row,
        gradeScore: row.gradeScore ?? 3,
        createdAt: new Date(row.createdAt).toLocaleDateString("ja-JP"),
      }));

      favoriteCourses = favRows.map((row) => ({
        ...row,
        memo: row.memo ?? "",
      }));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* プロフィールヘッダー */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
        <div className="bg-linear-to-r from-[#8e1728]/6 via-white to-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fdf2f4] text-[#8e1728]">
                <UserRound className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-[#8e1728]">
                  MY PAGE
                </p>
                <h1 className="text-lg font-bold text-zinc-900 sm:text-xl">
                  {userName}
                </h1>
                {email && <p className="text-xs text-zinc-500">{email}</p>}
              </div>
            </div>

            {!isLoggedIn && (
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