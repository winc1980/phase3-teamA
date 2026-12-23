import { and, desc, eq, inArray } from "drizzle-orm";
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  MessageSquareText,
  Sparkles,
  Tag,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import CourseQuickActions from "@/components/CourseQuickActions";
import FavButton from "@/components/fav";
import { Hearts } from "@/components/hearts";
import { ReviewButton } from "@/components/ReviewButton";
import ReviewListClient, {
  type DetailReviewItem,
} from "@/components/ReviewListClient";
import { Stars } from "@/components/stars";
import { Badge } from "@/components/ui/badge";
import { getDb } from "@/db";
import { courses, favorites, reviewLikes, reviews, users } from "@/db/schema";

const round1 = (n: number) => Math.round(n * 10) / 10;

function formatDate(date: Date | string | null | undefined) {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export default async function ClassDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const courseId = Number(id);
  if (Number.isNaN(courseId)) notFound();

  const db = getDb();
  const [dbCourse] = await db
    .select()
    .from(courses)
    .where(eq(courses.id, courseId));

  if (!dbCourse) notFound();

  const [dbReviews, session] = await Promise.all([
    db
      .select()
      .from(reviews)
      .where(eq(reviews.courseId, dbCourse.id))
      .orderBy(desc(reviews.createdAt)),
    auth(),
  ]);

  // ログイン中ユーザーのお気に入り状態＆「参考になった」済みレビューIDを取得
  let initialLikedIds: number[] = [];
  let initialFavorited = false;

  if (session?.user?.email) {
    const [dbUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, session.user.email))
      .limit(1);

    if (dbUser) {
      const [fav] = await db
        .select({ id: favorites.id })
        .from(favorites)
        .where(
          and(
            eq(favorites.userId, dbUser.id),
            eq(favorites.courseId, dbCourse.id),
          ),
        )
        .limit(1);
      initialFavorited = Boolean(fav);

      if (dbReviews.length > 0) {
        const reviewIds = dbReviews.map((r) => r.id);
        const likes = await db
          .select({ reviewId: reviewLikes.reviewId })
          .from(reviewLikes)
          .where(
            and(
              eq(reviewLikes.userId, dbUser.id),
              inArray(reviewLikes.reviewId, reviewIds),
            ),
          );
        initialLikedIds = likes.map((l) => l.reviewId);
      }
    }
  }

  const avgEasy =
    dbReviews.length === 0
      ? 0
      : round1(
          dbReviews.reduce((sum, r) => sum + r.easy, 0) / dbReviews.length,
        );

  const avgInteresting =
    dbReviews.length === 0
      ? 0
      : round1(
          dbReviews.reduce((sum, r) => sum + r.interesting, 0) /
            dbReviews.length,
        );

  const attendanceLabel =
    dbCourse.attendance === "1"
      ? "出欠あり"
      : dbCourse.attendance === "2"
        ? "時々あり"
        : dbCourse.attendance === "3"
          ? "出欠なし"
          : dbCourse.attendance || "未設定";

  const courseSpecs = [
    { label: "対象学部", value: dbCourse.faculty, icon: BookOpen },
    { label: "学期", value: dbCourse.semester || "未設定", icon: Calendar },
    {
      label: "曜日・時限",
      value: `${dbCourse.day}曜 ${dbCourse.period}限`,
      icon: Clock,
    },
    { label: "単位数", value: `${dbCourse.credits}単位`, icon: Award },
    {
      label: "履修人数",
      value: dbCourse.studentcount ? `${dbCourse.studentcount}人` : "未設定",
      icon: Users,
    },
    { label: "出欠確認", value: attendanceLabel, icon: CheckCircle2 },
  ];

  // レビュータグの自動集計（多い順）
  const tagCounts = Object.entries(
    dbReviews.reduce<Record<string, number>>((acc, review) => {
      for (const tag of review.tags) {
        acc[tag] = (acc[tag] ?? 0) + 1;
      }
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const courseCode = `21${String(dbCourse.id).padStart(4, "0")}A01`;

  const clientReviews: DetailReviewItem[] = dbReviews.map((review, idx) => ({
    id: review.id,
    easy: review.easy,
    interesting: review.interesting,
    tags: review.tags,
    text: review.text,
    helpful: review.helpful,
    createdAt: formatDate(review.createdAt),
    termLabel: dbCourse.semester ? `2026 ${dbCourse.semester}` : "2026 春学期",
    verified: idx % 2 === 0,
  }));

  return (
    <div className="flex flex-col gap-6">
      {/* 戻るリンク */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          授業一覧・ランキングに戻る
        </Link>
      </div>

      {/* 授業ヘッダーカード */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
        <div className="bg-gradient-to-r from-[#8e1728]/[0.06] via-white to-white p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className="rounded-md bg-[#fdf2f4] px-2.5 py-0.5 text-xs font-bold text-[#8e1728]"
                >
                  {dbCourse.faculty}
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  {dbCourse.day}曜{dbCourse.period}限
                </span>
                {dbCourse.semester && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                    <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                    {dbCourse.semester}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
                {dbCourse.name}
              </h1>

              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600">
                <UserRound className="h-4 w-4 text-zinc-400" />
                担当教員：{dbCourse.teacher}
              </p>

              <CourseQuickActions courseCode={courseCode} />
            </div>

            <div className="shrink-0 self-start">
              <FavButton
                courseId={dbCourse.id}
                initialFavorited={initialFavorited}
              />
            </div>
          </div>
        </div>

        {/* 楽単度・おもしろさ スコアサマリー */}
        <div className="grid grid-cols-1 divide-y divide-zinc-100 border-t border-zinc-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="flex items-center justify-between gap-4 p-5 sm:px-7 sm:py-6">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                <Sparkles className="h-3.5 w-3.5" />
                楽単度
              </p>
              <div className="mt-2 flex items-center text-2xl">
                <Stars rating={avgEasy} />
              </div>
              <p className="mt-1 text-[11px] text-zinc-400">
                {dbReviews.length > 0
                  ? `${dbReviews.length}件のレビュー平均`
                  : "まだ評価がありません"}
              </p>
            </div>
            <div className="text-right">
              <span className="text-4xl font-extrabold tracking-tight text-zinc-900 tabular-nums">
                {dbReviews.length > 0 ? avgEasy.toFixed(1) : "-"}
              </span>
              <span className="ml-1 text-sm font-medium text-zinc-400">
                / 5.0
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-5 sm:px-7 sm:py-6">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold text-rose-700">
                <Flame className="h-3.5 w-3.5" />
                おもしろさ
              </p>
              <div className="mt-2 flex items-center text-2xl">
                <Hearts rating={avgInteresting} />
              </div>
              <p className="mt-1 text-[11px] text-zinc-400">
                {dbReviews.length > 0
                  ? `${dbReviews.length}件のレビュー平均`
                  : "まだ評価がありません"}
              </p>
            </div>
            <div className="text-right">
              <span className="text-4xl font-extrabold tracking-tight text-zinc-900 tabular-nums">
                {dbReviews.length > 0 ? avgInteresting.toFixed(1) : "-"}
              </span>
              <span className="ml-1 text-sm font-medium text-zinc-400">
                / 5.0
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 成績評価・タグ集計・授業基本情報カード */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs sm:p-7">
        <div className="space-y-6">
          {/* 成績評価の割合 */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900">
                <BarChart3 className="h-4 w-4 text-[#8e1728]" />
                成績評価の割合
              </h2>
              <span className="text-[11px] font-medium text-zinc-400">
                シラバス連携で自動反映予定
              </span>
            </div>
            <div className="mt-3 overflow-hidden rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 px-4 py-3.5">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200/80">
                <div className="h-full w-0 rounded-full bg-[#8e1728]" />
              </div>
              <p className="mt-2 text-center text-xs text-zinc-400">
                評価割合データはまだ登録されていません
              </p>
            </div>
          </div>

          {/* みんなのタグ集計 */}
          {tagCounts.length > 0 && (
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-zinc-900">
                <Tag className="h-4 w-4 text-[#8e1728]" />
                口コミでよく挙げられている特徴
              </h2>
              <div className="flex flex-wrap gap-2">
                {tagCounts.map(([tag, count]) => (
                  <Link
                    key={tag}
                    href={`/?q=${encodeURIComponent(tag)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#8e1728]/20 bg-[#fdf2f4] px-3 py-1 text-xs font-semibold text-[#8e1728] transition hover:bg-[#8e1728] hover:text-white"
                  >
                    <span>#{tag}</span>
                    <span className="rounded-full bg-white/80 px-1.5 text-[11px] font-bold text-[#8e1728] tabular-nums">
                      {count}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 授業スペック一覧 */}
          <div>
            <h2 className="mb-3 text-sm font-bold text-zinc-900">授業情報</h2>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {courseSpecs.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-zinc-100 bg-zinc-50/70 px-3.5 py-3"
                  >
                    <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
                      <Icon className="h-3.5 w-3.5 text-zinc-400" />
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-zinc-900">
                      {spec.value}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </section>

      {/* レビュー・コメント一覧セクション */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2.5">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900">
              <MessageSquareText className="h-5 w-5 text-[#8e1728]" />
              レビュー・コメント
            </h2>
            <Badge
              variant="secondary"
              className="rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums"
            >
              {dbReviews.length}件
            </Badge>
          </div>

          <div>
            <ReviewButton courseId={dbCourse.id} courseTitle={dbCourse.name} />
          </div>
        </div>

        <ReviewListClient
          courseId={dbCourse.id}
          reviews={clientReviews}
          initialLikedIds={initialLikedIds}
        />
      </section>
    </div>
  );
}