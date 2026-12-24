// 開発用のダミーデータ。DB（Neon）につなぐまではここを表示する。
export type Review = {
  id: number;
  easy: number; // 単位の取りやすさ（1〜5）
  interesting: number;
  text: string;
  helpful: number; // 「役に立った」の数
  gradeScore?: number | null;
};

export type Course = {
  id: number;
  name: string;
  teacher: string;
  faculty: string;
  day: string;
  period: number;
  reviews: Review[];
  semester: string;
  credits:number;
  studentcount:number;
  attendance: number | string;//出欠の有無は1、2、３の順で有り、時々あり、なし
};

export const courses: Course[] = [
  {
    id: 1,
    name: "線形代数A",
    teacher: "山田先生",
    faculty: "基幹理工",
    day: "月",
    period: 2,
    reviews: [
      { id: 1, easy: 4, interesting: 4, text: "出欠はゆるい。テストは過去問から多めに出る。", helpful: 8 },
      { id: 2, easy: 5, interesting: 3, text: "説明が丁寧で質問しやすい。", helpful: 3 },
    ],
    semester: "前期",
    credits: 2,
    studentcount: 50,
    attendance: 1,
  },
  {
    id: 2,
    name: "プログラミング入門",
    teacher: "佐藤先生",
    faculty: "基幹理工",
    day: "月",
    period: 2,
    reviews: [{ id: 3, easy: 3, interesting:3, text: "毎週の課題が重い。でも力はつく。", helpful: 5 }],
    semester:"後期",
    credits:3,
    studentcount:80,
    attendance:1,
  },
  {
    id: 3,
    name: "英語1",
    teacher: "田中先生",
    faculty: "基幹理工",
    day: "月",
    period: 2,
    reviews: [{ id: 2, easy: 2, text: "期末試験が難しい。単位が来れば御の字。", helpful: 1 ,interesting: 4}],
    semester:"春学期",
    credits:2,
    studentcount:30,
    attendance:2,
  },
];

export function averageEasy(course: Course): number {
  if (course.reviews.length === 0) return 0;
  const sum = course.reviews.reduce((total, r) => total + r.easy, 0);
  return sum / course.reviews.length;
}

export function averageInteresting(course: Course): number {
  if (course.reviews.length === 0) return 0;
  const sum = course.reviews.reduce((total, r) => total + r.interesting, 0);
  return sum / course.reviews.length;
}

export function stars(score: number): string {
  const n = Math.round(score);
  return "★".repeat(n) + "☆".repeat(5 - n);
}

// 全授業の平均評価を計算
export function overallAverage(): {
  easy: number;
  interesting: number;
} {
  const allReviews = courses.flatMap((course) => course.reviews);

  if (allReviews.length === 0) {
    return { easy: 0, interesting: 0 };
  }

  const easy =
    allReviews.reduce((sum, review) => sum + review.easy, 0) /
    allReviews.length;

  const interesting =
    allReviews.reduce((sum, review) => sum + review.interesting, 0) /
    allReviews.length;

  return { easy, interesting };
}


export function overallScore(course: Course): number {
  const count = course.reviews.length;
  const standardCount = 10;

  const allAverage = overallAverage();

  const easy =
    (count * averageEasy(course) + standardCount * allAverage.easy) /
    (count + standardCount);

  const interesting =
    (count * averageInteresting(course) +
      standardCount * allAverage.interesting) /
    (count + standardCount);

  return (easy + interesting) / 2;
}

export function averageGradeScore(course: Course): number {
  if (course.reviews.length === 0) return 0;
  const total = course.reviews.reduce(
    (sum, r) => sum + (typeof r.gradeScore === "number" ? r.gradeScore : 3),
    0,
  );
  return total / course.reviews.length;
}