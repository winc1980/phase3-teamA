import { desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import FavButton from "@/components/fav";
import { Hearts } from "@/components/hearts";
import { ReportButton } from "@/components/ReportButton";
import { ReviewButton } from "@/components/ReviewButton";
import { Stars } from "@/components/stars";
import { getDb } from "@/db";
import { courses, reviews } from "@/db/schema";

const round1 = (n: number) => Math.round(n * 10) / 10;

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

  const dbReviews = await db
    .select()
    .from(reviews)
    .where(eq(reviews.courseId, dbCourse.id))
    .orderBy(desc(reviews.createdAt));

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

  return (
    <div className="min-h-screen bg-white-100 w-full">
      <div className="flex flex-col gap-y-2 mx-6">
        <div className="grid grid-cols-4 grid-rows-3 font-bold text-center">
          <div className="col-span-1 row-start-1 justify-end flex flex-col text-gray-400 w-full">
            <p>[{dbCourse.faculty}]</p>
          </div>
          <div className="col-span-1 row-start-2 justify-center flex flex-col text-black-100 text-3xl">
            <p className="text-zinc-900">{dbCourse.name}</p>
          </div>
          <div className="col-span-1 row-start-3 justify-start flex flex-col text-gray-400">
            担当教員：{dbCourse.teacher}
          </div>
          <FavButton />
        </div>

        <div className="bg-white border rounded-xl border-gray-300 grid grid-cols-2 grid-rows-2 p-4 flex items-center text-center my-1 shadow-sm border-[#8e1728]">
          <div className="col-start-1 col-end-2 text-bold text-xl text-gray-500 flex flex-col justify-start">
            楽単度
          </div>
          <div className="grid grid-cols-2 row-start-2 col-start-1 col-end-2 w-full">
            <div className="flex text-yellow-500 text-3xl justify-center">
              <Stars rating={avgEasy} />
            </div>
            <div className="col-start-2 text-yellow-500 font-bold text-3xl">
              {avgEasy}/5
            </div>
          </div>
          <div className="row-start-1 row-span-2 col-start-2 h-20 border-l-2 border-gray-400" />
          <div className="row-start-1 col-end-3 text-bold text-gray-500 text-xl">
            おもしろさ
          </div>
          <div className="grid grid-cols-2 row-start-2 col-start-2 col-end-3 justify-center">
            <div className="flex text-red-300 text-3xl justify-center">
              <Hearts rating={avgInteresting} />
            </div>
            <div className="col-start-2 font-bold text-red-600 text-3xl justify-center">
              {avgInteresting}/5
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-xl border-gray-300 grid grid-cols-3 grid-rows-3 p-4 text-center shadow-sm border-[#8e1728] font-bold">
          <div className="col-start-1 col-end-2 text-bold text-xl text-black">
            成績評価の割合
          </div>
          <div className="row-start-2 col-start-1 col-end-6 bg-red border rounded-xl border-gray-300 grid grid-cols-10 p-4 mx-4" />
          <div className="text-gray-600 text-s row-start-3">
            対象:{dbCourse.faculty}
          </div>
          <div className="text-gray-600 text-s row-start-3">
            学期:{dbCourse.semester}
          </div>
          <div className="text-gray-600 text-s row-start-3">
            時限:{dbCourse.day}曜{dbCourse.period}限
          </div>
          <div className="text-gray-600 text-s row-start-4">
            単位:{dbCourse.credits}単位
          </div>
          <div className="text-gray-600 text-s row-start-4">
            人数:{dbCourse.studentcount}人
          </div>
          <div className="text-gray-600 text-s row-start-4">
            出欠:{attendanceLabel}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 shadow-sm hover:border-[#8e1728]">
          <ReviewButton courseId={dbCourse.id} courseTitle={dbCourse.name} />
          <p className="text-lg font-bold text-zinc-900">
            レビュー・コメント（{dbReviews.length} 件）
          </p>
          {dbReviews.map((review) => (
            <div key={review.id} className="bg-white border rounded-xl p-4">
              <ReportButton />
              <div className="flex items-center gap-4">
                <span className="font-bold text-amber-500">
                  <Stars rating={review.easy} />{" "}
                  <span className="ml-1 text-zinc-800">
                    {review.easy.toFixed(1)}
                  </span>
                </span>
                <span className="font-bold text-rose-500">
                  <Hearts rating={review.interesting} />{" "}
                  <span className="ml-1 text-zinc-800">
                    {review.interesting.toFixed(1)}
                  </span>
                </span>
              </div>
              {review.tags.length > 0 && (
                <div className="my-2 flex flex-wrap gap-1.5">
                  {review.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-[#8e1728]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-zinc-900">{review.text}</p>
              <button
                type="button"
                className="block ml-auto text-black py-2 px-4 rounded-3xl border border-gray-500 duration-300"
              >
                ↑参考になった：{review.helpful}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}