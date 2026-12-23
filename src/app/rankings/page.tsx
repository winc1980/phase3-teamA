import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import RankingSection from "@/components/RankingSection";
import { getDb } from "@/db";
import { courses, reviews } from "@/db/schema";

export default async function RankingsPage() {
  const db = getDb();
  const dbCourses = await db.select().from(courses);
  const dbReviews = await db.select().from(reviews);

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

      <RankingSection courses={allCourses} showMoreLink={false} />
    </div>
  );
}