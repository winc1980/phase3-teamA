import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import RankingSection from "@/components/RankingSection";
import { getDb } from "@/db";
import { courses, reviews } from "@/db/schema";

async function RankingsContent() {
  const db = getDb();
  const [dbCourses, dbReviews] = await Promise.all([
    db.select().from(courses),
    db.select().from(reviews),
  ]);

  const allCourses = dbCourses.map((course) => ({
    ...course,
    reviews: dbReviews
      .filter((r) => r.courseId === course.id)
      .map((r) => ({
        ...r,
        interesting: r.interesting,
        helpful: r.helpful ?? 0,
      })),
  }));

  return <RankingSection courses={allCourses} showMoreLink={false} />;
}

export default function RankingsPage() {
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
            <div className="h-14 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
            <div className="h-96 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
          </div>
        }
      >
        <RankingsContent />
      </Suspense>
    </div>
  );
}