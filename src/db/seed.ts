import { and, eq } from "drizzle-orm";
import { getDb } from "./index";
import { courses } from "./schema";

const SAMPLE_COURSES = [
  {
    name: "プログラミング基礎",
    teacher: "佐藤 健一",
    faculty: "基幹理工学部",
    day: "火",
    period: 2,
    semester: "春学期",
    credits: 2,
    studentcount: 180,
    attendance: "2",
  },
  {
    name: "アルゴリズムとデータ構造",
    teacher: "高橋 誠",
    faculty: "基幹理工学部",
    day: "木",
    period: 3,
    semester: "春学期",
    credits: 2,
    studentcount: 120,
    attendance: "1",
  },
  {
    name: "情報セキュリティ入門",
    teacher: "鈴木 悠太",
    faculty: "基幹理工学部",
    day: "水",
    period: 4,
    semester: "秋学期",
    credits: 2,
    studentcount: 95,
    attendance: "3",
  },
  {
    name: "ミクロ経済学入門",
    teacher: "田中 浩司",
    faculty: "政治経済学部",
    day: "月",
    period: 3,
    semester: "春学期",
    credits: 2,
    studentcount: 300,
    attendance: "3",
  },
  {
    name: "現代政治分析",
    teacher: "伊藤 恵美",
    faculty: "政治経済学部",
    day: "金",
    period: 2,
    semester: "秋学期",
    credits: 2,
    studentcount: 240,
    attendance: "2",
  },
  {
    name: "民法総則",
    teacher: "渡辺 隆",
    faculty: "法学部",
    day: "火",
    period: 1,
    semester: "春学期",
    credits: 2,
    studentcount: 260,
    attendance: "3",
  },
  {
    name: "マーケティング論",
    teacher: "中村 彩",
    faculty: "商学部",
    day: "水",
    period: 2,
    semester: "春学期",
    credits: 2,
    studentcount: 220,
    attendance: "2",
  },
  {
    name: "会計学基礎",
    teacher: "小林 直樹",
    faculty: "商学部",
    day: "木",
    period: 4,
    semester: "秋学期",
    credits: 2,
    studentcount: 190,
    attendance: "1",
  },
  {
    name: "心理学概論",
    teacher: "加藤 智子",
    faculty: "オープン科目",
    day: "金",
    period: 3,
    semester: "春学期",
    credits: 2,
    studentcount: 450,
    attendance: "3",
  },
  {
    name: "映画と現代社会",
    teacher: "吉田 拓也",
    faculty: "オープン科目",
    day: "月",
    period: 5,
    semester: "秋学期",
    credits: 2,
    studentcount: 350,
    attendance: "3",
  },
];

async function seed() {
  const db = getDb();
  let inserted = 0;

  for (const item of SAMPLE_COURSES) {
    const existing = await db
      .select({ id: courses.id })
      .from(courses)
      .where(and(eq(courses.name, item.name), eq(courses.teacher, item.teacher)))
      .limit(1);

    if (existing.length > 0) {
      continue;
    }

    await db.insert(courses).values(item);
    inserted++;
  }

  console.log(`完了: ${inserted}件の授業を追加しました`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("シード実行エラー:", err);
  process.exit(1);
});