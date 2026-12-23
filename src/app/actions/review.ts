"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import type { ReviewInput } from "@/components/ReviewModal";
import { getDb } from "@/db";
import { reviews, users } from "@/db/schema";

export async function createReview(courseId: number, input: ReviewInput) {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    throw new Error("レビューを投稿するには早稲田メールでログインしてください");
  }

  const db = getDb();

  // ログイン中のユーザーを DB から取得（未登録なら自動作成）
  let [dbUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!dbUser) {
    [dbUser] = await db
      .insert(users)
      .values({
        email,
        name: session.user?.name ?? null,
      })
      .returning();
  }

  if (!dbUser) {
    throw new Error("ユーザー情報の取得に失敗しました");
  }

  await db.insert(reviews).values({
    courseId,
    userId: dbUser.id,
    easy: input.easy,
    interesting: input.interesting,
    tags: input.tags,
    text: input.text.trim(),
  });

  // 投稿後に各ページの表示を最新化
  revalidatePath(`/class-detail/${courseId}`);
  revalidatePath("/");
  revalidatePath("/rankings");
  revalidatePath("/mypage");
}