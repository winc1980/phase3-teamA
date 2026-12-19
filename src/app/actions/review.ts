"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import type { ReviewInput } from "@/components/ReviewModal";
import { getDb } from "@/db";
import { reviews, users } from "@/db/schema";

const GUEST_EMAIL = "guest@waseda.jp";

export async function createReview(courseId: number, input: ReviewInput) {
  const db = getDb();

  // ログイン機能ができるまでは仮ユーザーを使う（なければ自動作成）
  let [guestUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, GUEST_EMAIL));

  if (!guestUser) {
    [guestUser] = await db
      .insert(users)
      .values({
        email: GUEST_EMAIL,
        name: "ゲストユーザー",
      })
      .returning();
  }

  if (!guestUser) {
    throw new Error("ユーザー情報の取得に失敗しました");
  }

  await db.insert(reviews).values({
    courseId,
    userId: guestUser.id,
    easy: input.easy,
    interesting: input.interesting,
    tags: input.tags,
    text: input.text.trim(),
  });

  // 投稿後に詳細ページとトップページの表示を最新化
  revalidatePath(`/class-detail/${courseId}`);
  revalidatePath("/");
}