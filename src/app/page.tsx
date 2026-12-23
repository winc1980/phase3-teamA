import { Suspense } from "react";
import TopCourseExplorer from "@/components/TopCourseExplorer";
import { getDb } from "@/db";
import { courses, reviews } from "@/db/schema";

async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, dbCourses, dbReviews] = await Promise.all([
    searchParams,
    getDb().select().from(courses),
    getDb().select().from(reviews),
  ]);

  const initialCourses = dbCourses.map((course) => ({
    ...course,
    attendance: Number(course.attendance) || 0,
    reviews: dbReviews
      .filter((r) => r.courseId === course.id)
      .map((r) => ({
        ...r,
        interesting: r.interesting,
        helpful: r.helpful ?? 0,
      })),
  }));

  return (
    <TopCourseExplorer
      key={q ?? ""}
      initialCourses={initialCourses}
      initialKeyword={q ?? ""}
    />
  );
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-72 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
          <div className="h-96 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
        </div>
      }
    >
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}