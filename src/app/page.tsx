import TopCourseExplorer from "@/components/TopCourseExplorer";
import { getDb } from "@/db";
import { courses, reviews } from "@/db/schema";

export default async function Home() {
  const db = getDb();
  const dbCourses = await db.select().from(courses);
  const dbReviews = await db.select().from(reviews);

  const initialCourses = dbCourses.map((course) => ({
    ...course,
    reviews: dbReviews
      .filter((r) => r.courseId === course.id)
      .map((r) => ({
        ...r,
        interesting: r.easy, // 今 schema に interesting がないため仮で easy を流用
        helpful: 0,
      })),
  }));

  return <TopCourseExplorer initialCourses={initialCourses} />;
}