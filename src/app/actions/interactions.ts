"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { getDb } from "@/db";
import {
  courseRequests,
  favorites,
  reviewLikes,
  reviews,
  users,
} from "@/db/schema";

type ToggleHelpfulResult =
  | { ok: true; liked: boolean; helpful: number }
  | { ok: false; error: string };

export async function toggleReviewHelpful(
  reviewId: number,
  courseId: number,
): Promise<ToggleHelpfulResult> {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    return {
      ok: false,
      error: "「参考になった」を押すには早稲田メールでログインしてください",
    };
  }

  const db = getDb();

  let [dbUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!dbUser) {
    [dbUser] = await db
      .insert(users)
      .values({ email, name: session.user?.name ?? null })
      .returning({ id: users.id });
  }

  if (!dbUser) {
    return { ok: false, error: "ユーザー情報の取得に失敗しました" };
  }

  const [existing] = await db
    .select({ id: reviewLikes.id })
    .from(reviewLikes)
    .where(
      and(
        eq(reviewLikes.reviewId, reviewId),
        eq(reviewLikes.userId, dbUser.id),
      ),
    )
    .limit(1);

  let liked: boolean;
  let updatedHelpful: number;

  if (existing) {
    // すでに押済みなら取り消し
    await db.delete(reviewLikes).where(eq(reviewLikes.id, existing.id));

    const [updated] = await db
      .update(reviews)
      .set({ helpful: sql`GREATEST(${reviews.helpful} - 1, 0)` })
      .where(eq(reviews.id, reviewId))
      .returning({ helpful: reviews.helpful });

    liked = false;
    updatedHelpful = updated?.helpful ?? 0;
  } else {
    // 未押下なら追加
    await db.insert(reviewLikes).values({
      reviewId,
      userId: dbUser.id,
    });

    const [updated] = await db
      .update(reviews)
      .set({ helpful: sql`${reviews.helpful} + 1` })
      .where(eq(reviews.id, reviewId))
      .returning({ helpful: reviews.helpful });

    liked = true;
    updatedHelpful = updated?.helpful ?? 1;
  }

  revalidatePath(`/class-detail/${courseId}`);
  revalidatePath("/mypage");

  return { ok: true, liked, helpful: updatedHelpful };
}

type SubmitCourseRequestInput = {
  courseName: string;
  teacher: string;
  faculty: string;
  memo: string;
};

type SubmitCourseRequestResult =
  | { ok: true }
  | { ok: false; error: string };

export async function submitCourseRequest(
  input: SubmitCourseRequestInput,
): Promise<SubmitCourseRequestResult> {
  const courseName = input.courseName.trim();
  const teacher = input.teacher.trim();
  const faculty = input.faculty.trim();
  const memo = input.memo.trim();

  if (!courseName) {
    return { ok: false, error: "授業名を入力してください" };
  }

  const db = getDb();
  const session = await auth();
  let userId: number | null = null;

  if (session?.user?.email) {
    const [dbUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, session.user.email))
      .limit(1);
    userId = dbUser?.id ?? null;
  }

  await db.insert(courseRequests).values({
    userId,
    courseName,
    teacher,
    faculty: faculty || "未選択",
    memo,
  });

  return { ok: true };
}

type ToggleFavoriteResult =
  | { ok: true; favorited: boolean }
  | { ok: false; error: string };

export async function toggleFavorite(
  courseId: number,
): Promise<ToggleFavoriteResult> {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    return {
      ok: false,
      error: "お気に入り登録するには早稲田メールでログインしてください",
    };
  }

  const db = getDb();

  let [dbUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!dbUser) {
    [dbUser] = await db
      .insert(users)
      .values({ email, name: session.user?.name ?? null })
      .returning({ id: users.id });
  }

  if (!dbUser) {
    return { ok: false, error: "ユーザー情報の取得に失敗しました" };
  }

  const [existing] = await db
    .select({ id: favorites.id })
    .from(favorites)
    .where(
      and(eq(favorites.courseId, courseId), eq(favorites.userId, dbUser.id)),
    )
    .limit(1);

  let favorited: boolean;

  if (existing) {
    await db.delete(favorites).where(eq(favorites.id, existing.id));
    favorited = false;
  } else {
    await db.insert(favorites).values({
      courseId,
      userId: dbUser.id,
    });
    favorited = true;
  }

  revalidatePath(`/class-detail/${courseId}`);
  revalidatePath("/mypage");

  return { ok: true, favorited };
}

export async function updateFavoriteMemo(courseId: number, memo: string) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return { ok: false as const, error: "ログインが必要です。" };
  }

  const db = getDb();
  const [dbUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!dbUser) {
    return { ok: false as const, error: "ユーザー情報が見つかりません。" };
  }

  const trimmed = memo.trim().slice(0, 120);

  await db
    .update(favorites)
    .set({ memo: trimmed || null })
    .where(
      and(eq(favorites.userId, dbUser.id), eq(favorites.courseId, courseId)),
    );

  revalidatePath("/mypage");
  return { ok: true as const, memo: trimmed };
}