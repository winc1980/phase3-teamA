import TopCourseExplorer from "@/components/TopCourseExplorer";
import { courses } from "@/data/dummy";

export default function Home() {
  return <TopCourseExplorer initialCourses={courses} />;
}