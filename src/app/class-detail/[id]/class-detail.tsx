import { and, desc, eq, inArray } from "drizzle-orm";
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Crown,
  Flame,
  MessageSquareText,
  Sparkles,
  Tag,
  Ticket,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import CourseQuickActions from "@/components/CourseQuickActions";
import { Crowns } from "@/components/crowns";
import FavButton from "@/components/fav";
import { Hearts } from "@/components/hearts";
import { ReviewButton } from "@/components/ReviewButton";
import ReviewListClient, {
  type DetailReviewItem,
} from "@/components/ReviewListClient";
import { SemesterBadge } from "@/components/SemesterBadge";
import { Stars } from "@/components/stars";
import { Badge } from "@/components/ui/badge";
import {
  getLotteryBadgeFromReviews,
  type LotteryBadge,
  MILESTONE_SPEC_ROWS,
} from "@/data/course-tags";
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

function lotteryBadgeStyle(tone: LotteryBadge["tone"]): string {
  if (tone === "high") {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  if (tone === "low") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  return "border-amber-200 bg-amber-50 text-amber-800";
}

type EvalBreakdownItem = {
  key: "exam" | "report" | "participation";
  label: string;
  percent: number;
  barClass: string;
  dotClass: string;
};

/** シラバス連携前の目安ゲージを算出（口コミタグがある場合は矛盾しないように調整） */
function buildEvaluationGauge(
  allTags: string[],
  hasReviews: boolean,
): EvalBreakdownItem[] {
  let exam = 50;
  let report = 30;
  let participation = 20;

  if (hasReviews && allTags.length > 0) {
    exam = 40;
    report = 35;
    participation = 25;

    const hasTag = (keyword: string) =>
      allTags.some((t) => t.includes(keyword));

    if (hasTag("テストなし") || hasTag("試験なし")) {
      exam = 0;
    } else if (hasTag("テスト重視") || hasTag("試験重視")) {
      exam += 30;
    }

    if (hasTag("レポート重視")) {
      report += 35;
    } else if (hasTag("レポート")) {
      report += 15;
    }

    if (hasTag("出席重視") || hasTag("平常点") || hasTag("グループワーク")) {
      participation += 15;
    }
    if (hasTag("出席ゆるい") || hasTag("出席なし")) {
      participation = Math.max(10, participation - 10);
    }

    const total = exam + report + participation;
    if (total > 0) {
      const rawExam = Math.round((exam / total) * 100);
      const rawReport = Math.round((report / total) * 100);
      exam = rawExam;
      report = rawReport;
      participation = Math.max(0, 100 - rawExam - rawReport);
    }
  }

  return [
    {
      key: "exam",
      label: "試験",
      percent: exam,
      barClass: "bg-[#8e1728]",
      dotClass: "bg-[#8e1728]",
    },
    {
      key: "report",
      label: "レポート・課題",
      percent: report,
      barClass: "bg-amber-500",
      dotClass: "bg-amber-500",
    },
    {
      key: "participation",
      label: "平常点・出席",
      percent: participation,
      barClass: "bg-emerald-500",
      dotClass: "bg-emerald-500",
    },
  ];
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
  const lotteryBadge = getLotteryBadgeFromReviews(dbReviews);

  const avgGradeScore =
    dbReviews.length === 0
      ? 0
      : round1(
          dbReviews.reduce((sum, r) => sum + (r.gradeScore ?? 3), 0) /
            dbReviews.length,
        );

  // マイルストーン風：項目ごとの最多回答を自動集計
  const milestoneSummary = MILESTONE_SPEC_ROWS.flatMap((row) => {
    const counts = row.options
      .map((opt) => ({
        label: opt,
        count: dbReviews.filter((r) => (r.tags ?? []).includes(opt)).length,
      }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count);

    const top = counts[0];
    if (!top) return [];

    return [
      {
        key: row.key,
        label: row.label,
        top,
      },
    ];
  });

  // 集計カードに含まれている定型項目タグは「その他の特徴タグ」から除外して重複を防止
  const milestoneOptionSet = new Set<string>(
    MILESTONE_SPEC_ROWS.flatMap((row) => [...row.options]),
  );

  const allReviewTags = dbReviews.flatMap((r) => r.tags ?? []);

  const extraTagCounts = Object.entries(
    allReviewTags.reduce<Record<string, number>>((acc, tag) => {
      if (milestoneOptionSet.has(tag)) return acc;
      acc[tag] = (acc[tag] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const evaluationGauge = buildEvaluationGauge(
    allReviewTags,
    dbReviews.length > 0,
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

  const courseCode = `21${String(dbCourse.id).padStart(4, "0")}A01`;

  const clientReviews: DetailReviewItem[] = dbReviews.map((review, idx) => ({
    id: review.id,
    easy: review.easy,
    interesting: review.interesting,
    gradeScore: review.gradeScore ?? 3,
    tags: review.tags ?? [],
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
        <div className="bg-linear-to-r from-[#8e1728]/6 via-white to-white p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className="rounded-md bg-[#fdf2f4] px-2.5 py-0.5 text-xs font-bold text-[#8e1728]"
                >
                  {dbCourse.faculty}
                </Badge>
                <SemesterBadge semester={dbCourse.semester} />
                {lotteryBadge && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold ${lotteryBadgeStyle(lotteryBadge.tone)}`}
                  >
                    <Ticket className="h-3 w-3" />
                    {lotteryBadge.label}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  {dbCourse.day}曜{dbCourse.period}限
                </span>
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

        {/* 3軸スコアサマリー（楽単度・おもしろさ・取得成績のよさ） */}
        <div className="grid grid-cols-1 divide-y divide-zinc-100 border-t border-zinc-100 md:grid-cols-3 md:divide-x md:divide-y-0">
          {/* 楽単度 */}
          <div className="flex items-center justify-between gap-3 p-5 sm:px-6 sm:py-6">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                <Sparkles className="h-3.5 w-3.5" />
                楽単度
              </p>
              <div className="mt-2 flex items-center">
                <Stars rating={avgEasy} size={18} />
              </div>
              <p className="mt-1 text-[11px] text-zinc-400">
                {dbReviews.length > 0
                  ? `${dbReviews.length}件の平均`
                  : "まだ評価がありません"}
              </p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold tracking-tight text-zinc-900 tabular-nums">
                {dbReviews.length > 0 ? avgEasy.toFixed(1) : "-"}
              </span>
              <span className="ml-0.5 text-xs font-medium text-zinc-400">
                /5.0
              </span>
            </div>
          </div>

          {/* おもしろさ */}
          <div className="flex items-center justify-between gap-3 p-5 sm:px-6 sm:py-6">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold text-rose-700">
                <Flame className="h-3.5 w-3.5" />
                おもしろさ
              </p>
              <div className="mt-2 flex items-center">
                <Hearts rating={avgInteresting} size={18} />
              </div>
              <p className="mt-1 text-[11px] text-zinc-400">
                {dbReviews.length > 0
                  ? `${dbReviews.length}件の平均`
                  : "まだ評価がありません"}
              </p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold tracking-tight text-zinc-900 tabular-nums">
                {dbReviews.length > 0 ? avgInteresting.toFixed(1) : "-"}
              </span>
              <span className="ml-0.5 text-xs font-medium text-zinc-400">
                /5.0
              </span>
            </div>
          </div>

          {/* 取得成績のよさ */}
          <div className="flex items-center justify-between gap-3 p-5 sm:px-6 sm:py-6">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <Crown className="h-3.5 w-3.5" />
                取得成績のよさ
              </p>
              <div className="mt-2 flex items-center">
                <Crowns rating={avgGradeScore} size={18} />
              </div>
              <p className="mt-1 text-[11px] text-zinc-400">
                {dbReviews.length > 0
                  ? `${dbReviews.length}件の平均`
                  : "まだ評価がありません"}
              </p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold tracking-tight text-zinc-900 tabular-nums">
                {dbReviews.length > 0 ? avgGradeScore.toFixed(1) : "-"}
              </span>
              <span className="ml-0.5 text-xs font-medium text-zinc-400">
                /5.0
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 評価割合ゲージ・マイルストーン風集計・授業基本情報カード */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs sm:p-7">
        <div className="space-y-6">
          {/* 成績評価の割合ゲージ（シラバスから反映予定） */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900">
                <BarChart3 className="h-4 w-4 text-[#8e1728]" />
                成績評価の割合
              </h2>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-500">
                シラバスから反映予定
              </span>
            </div>

            <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-4">
              {/* スタックゲージ */}
              <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-zinc-200/70">
                {evaluationGauge.map((item) =>
                  item.percent > 0 ? (
                    <div
                      key={item.key}
                      className={`h-full transition-all ${item.barClass}`}
                      style={{ width: `${item.percent}%` }}
                      title={`${item.label} ${item.percent}%`}
                    />
                  ) : null,
                )}
              </div>

              {/* 凡例 */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  {evaluationGauge.map((item) => (
                    <span
                      key={item.key}
                      className="inline-flex items-center gap-1.5 font-semibold text-zinc-700"
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${item.dotClass}`}
                      />
                      <span>{item.label}</span>
                      <span className="font-bold text-zinc-900 tabular-nums">
                        {item.percent}%
                      </span>
                    </span>
                  ))}
                </div>
                <span className="text-[11px] text-zinc-400">
                  {dbReviews.length > 0
                    ? "※口コミ傾向からの目安（シラバス連携後に確定値へ更新）"
                    : "※仮の目安（シラバス連携後に正確な割合を反映予定）"}
                </span>
              </div>
            </div>
          </div>

          {/* 口コミから自動集計した授業データ（マイルストーン風・クリックで検索可） */}
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900">
                <ClipboardList className="h-4 w-4 text-[#8e1728]" />
                口コミ集計データ（最多回答）
              </h2>
              <span className="text-[11px] text-zinc-400">
                みんなの投稿から自動集計・タップで関連検索
              </span>
            </div>

            {milestoneSummary.length > 0 ? (
              <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
                {milestoneSummary.map((item) => (
                  <Link
                    key={item.key}
                    href={`/?q=${encodeURIComponent(item.top.label)}`}
                    className="group rounded-xl border border-zinc-200/70 bg-zinc-50/70 px-3 py-2.5 transition hover:border-[#8e1728]/40 hover:bg-[#fdf2f4]/60"
                  >
                    <dt className="text-[11px] font-semibold text-zinc-400 group-hover:text-[#8e1728]/80">
                      {item.label}
                    </dt>
                    <dd className="mt-1 flex items-center justify-between gap-1 text-xs font-bold text-zinc-900 group-hover:text-[#8e1728]">
                      <span className="truncate">{item.top.label}</span>
                      <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#8e1728] tabular-nums">
                        {item.top.count}
                      </span>
                    </dd>
                  </Link>
                ))}
              </dl>
            ) : (
              <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 px-4 py-4 text-center text-xs text-zinc-400">
                口コミで出欠・試験・課題などの項目が選ばれると、ここに自動集計されます
              </div>
            )}
          </div>

          {/* 定型項目以外の追加タグがある場合のみ表示 */}
          {extraTagCounts.length > 0 && (
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-zinc-900">
                <Tag className="h-4 w-4 text-[#8e1728]" />
                その他の特徴タグ
              </h2>
              <div className="flex flex-wrap gap-2">
                {extraTagCounts.map(([tag, count]) => (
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
              {/* 学期（季節・通年アイコン付き） */}
              <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 px-3.5 py-3">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
                  <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                  学期
                </dt>
                <dd className="mt-1.5">
                  {dbCourse.semester ? (
                    <SemesterBadge semester={dbCourse.semester} />
                  ) : (
                    <span className="text-sm font-bold text-zinc-900">
                      未設定
                    </span>
                  )}
                </dd>
              </div>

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