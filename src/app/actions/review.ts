"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { reviewLikes, reviews, users } from "@/db/schema";

export type ReviewPayload = {
  easy: number;
  interesting: number;
  gradeScore: number;
  takenYear?: number;
  tags: string[];
  text: string;
};

const DEFAULT_TAKEN_YEAR = 2026;

async function requireDbUser() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    throw new Error("早稲田メールでログインしてください。");
  }

  const db = getDb();
  const [dbUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!dbUser) {
    throw new Error("ユーザー情報が見つかりません。再ログインしてください。");
  }

  return { db, dbUser };
}

function validateReviewInput(input: ReviewPayload) {
  const easy = Math.round(Number(input.easy));
  const interesting = Math.round(Number(input.interesting));
  const gradeScore = Math.round(Number(input.gradeScore));
  const takenYear =
    input.takenYear === undefined
      ? DEFAULT_TAKEN_YEAR
      : Math.round(Number(input.takenYear));
  const text = input.text.trim();
  const tags = Array.isArray(input.tags)
    ? Array.from(new Set(input.tags)).slice(0, 20)
    : [];

  if (
    easy < 1 ||
    easy > 5 ||
    interesting < 1 ||
    interesting > 5 ||
    gradeScore < 1 ||
    gradeScore > 5
  ) {
    throw new Error("評価スコアは1〜5の範囲で選択してください。");
  }
  if (Number.isNaN(takenYear) || takenYear < 2000 || takenYear > 2100) {
    throw new Error("受講年度を正しく選択してください。");
  }
  if (!text) {
    throw new Error("口コミ本文を入力してください。");
  }
  if (text.length > 500) {
    throw new Error("口コミ本文は500文字以内で入力してください。");
  }

  return { easy, interesting, gradeScore, takenYear, tags, text };
}

export async function createReview(courseId: number, input: ReviewPayload) {
  const { db, dbUser } = await requireDbUser();
  const validated = validateReviewInput(input);

  const existing = await db
    .select({ id: reviews.id })
    .from(reviews)
    .where(and(eq(reviews.courseId, courseId), eq(reviews.userId, dbUser.id)))
    .limit(1);

  if (existing.length > 0) {
    throw new Error(
      "この授業にはすでに口コミを投稿済みです。マイページから編集できます。",
    );
  }

  await db.insert(reviews).values({
    courseId,
    userId: dbUser.id,
    easy: validated.easy,
    interesting: validated.interesting,
    gradeScore: validated.gradeScore,
    takenYear: validated.takenYear,
    tags: validated.tags,
    text: validated.text,
  });

  revalidatePath("/");
  revalidatePath("/rankings");
  revalidatePath("/mypage");
  revalidatePath(`/class-detail/${courseId}`);
}

export async function updateReview(reviewId: number, input: ReviewPayload) {
  const { db, dbUser } = await requireDbUser();
  const validated = validateReviewInput(input);

  const [target] = await db
    .select({ id: reviews.id, courseId: reviews.courseId })
    .from(reviews)
    .where(and(eq(reviews.id, reviewId), eq(reviews.userId, dbUser.id)))
    .limit(1);

  if (!target) {
    throw new Error("編集対象の口コミが見つかりません。");
  }

  await db
    .update(reviews)
    .set({
      easy: validated.easy,
      interesting: validated.interesting,
      gradeScore: validated.gradeScore,
      takenYear: validated.takenYear,
      tags: validated.tags,
      text: validated.text,
    })
    .where(and(eq(reviews.id, reviewId), eq(reviews.userId, dbUser.id)));

  revalidatePath("/");
  revalidatePath("/rankings");
  revalidatePath("/mypage");
  revalidatePath(`/class-detail/${target.courseId}`);
}

export async function deleteReview(reviewId: number) {
  const { db, dbUser } = await requireDbUser();

  const [target] = await db
    .select({ id: reviews.id, courseId: reviews.courseId })
    .from(reviews)
    .where(and(eq(reviews.id, reviewId), eq(reviews.userId, dbUser.id)))
    .limit(1);

  if (!target) {
    throw new Error("削除対象の口コミが見つかりません。");
  }

  await db.delete(reviewLikes).where(eq(reviewLikes.reviewId, reviewId));
  await db
    .delete(reviews)
    .where(and(eq(reviews.id, reviewId), eq(reviews.userId, dbUser.id)));

  revalidatePath("/");
  revalidatePath("/rankings");
  revalidatePath("/mypage");
  revalidatePath(`/class-detail/${target.courseId}`);
}