"use server";

import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { circleMembers, circles, notifications, users } from "@/db/schema";
import {
  getCurrentDbUser,
  isEnvAdminEmail,
  requireAdminUser,
} from "@/lib/circles";

function generateInviteCode(): string {
  return randomBytes(4).toString("hex");
}

function isValidDiscordWebhook(url: string): boolean {
  return (
    url.startsWith("https://discord.com/api/webhooks/") ||
    url.startsWith("https://discordapp.com/api/webhooks/")
  );
}

/** 安全な画像Data URL（PNG/JPEG/WebP/GIF・上限150KB）またはhttps画像URLのみ許可 */
function sanitizeIconUrl(raw?: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;

  if (
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)
  ) {
    if (trimmed.length > 200_000) {
      throw new Error("アイコン画像のデータサイズが大きすぎます。");
    }
    return trimmed;
  }

  if (trimmed.startsWith("https://") && trimmed.length <= 500) {
    return trimmed;
  }

  throw new Error("アイコン画像の形式が正しくありません。");
}

/** 1) サークル作成申請（ログイン中の代表者） */
export async function applyCircle(input: {
  name: string;
  description?: string;
  targetReviews: number;
  deadline?: string;
  webhookUrl?: string;
  iconUrl?: string | null;
}) {
  const user = await getCurrentDbUser();
  if (!user) {
    throw new Error("早稲田メールでログインしてください。");
  }

  const name = input.name.trim();
  const description = input.description?.trim().slice(0, 200) || null;
  const targetReviews = Math.min(
    1000,
    Math.max(5, Math.round(Number(input.targetReviews) || 30)),
  );
  const webhookUrl = input.webhookUrl?.trim() || null;
  const iconUrl = sanitizeIconUrl(input.iconUrl);

  if (!name || name.length > 50) {
    throw new Error("サークル名は1〜50文字で入力してください。");
  }
  if (webhookUrl && !isValidDiscordWebhook(webhookUrl)) {
    throw new Error(
      "Discord Webhook URL の形式が正しくありません（https://discord.com/api/webhooks/...）。",
    );
  }

  const deadlineDate =
    input.deadline && !Number.isNaN(Date.parse(input.deadline))
      ? new Date(input.deadline)
      : null;

  const db = getDb();
  const inviteCode = generateInviteCode();

  const [created] = await db
    .insert(circles)
    .values({
      name,
      description,
      status: "pending",
      inviteCode,
      targetReviews,
      deadline: deadlineDate,
      leaderUserId: user.id,
      iconUrl,
      webhookUrl,
    })
    .returning({ id: circles.id });

  await db.insert(circleMembers).values({
    circleId: created.id,
    userId: user.id,
    role: "leader",
  });

  revalidatePath("/circles");
  revalidatePath("/mypage");
  revalidatePath("/admin");
  return { ok: true as const, circleId: created.id };
}

/** 2) 招待コードからサークルに参加 */
export async function joinCircleByCode(code: string) {
  const user = await getCurrentDbUser();
  if (!user) {
    throw new Error("参加するには早稲田メールでログインしてください。");
  }

  const db = getDb();
  const [circle] = await db
    .select()
    .from(circles)
    .where(eq(circles.inviteCode, code.trim()))
    .limit(1);

  if (circle?.status !== "approved") {
    throw new Error("この招待リンクは無効か、まだ承認されていません。");
  }

  const existing = await db
    .select({ id: circleMembers.id })
    .from(circleMembers)
    .where(
      and(
        eq(circleMembers.circleId, circle.id),
        eq(circleMembers.userId, user.id),
      ),
    )
    .limit(1);

  if (existing.length === 0) {
    await db.insert(circleMembers).values({
      circleId: circle.id,
      userId: user.id,
      role: "member",
    });
  }

  revalidatePath("/circles");
  revalidatePath("/mypage");
  revalidatePath("/admin");
  revalidatePath(`/join/${code}`);
  return { ok: true as const, circleName: circle.name };
}

/** 2-b) サークル検索結果から承認済みサークルに参加 */
export async function joinCircleById(circleId: number) {
  const user = await getCurrentDbUser();
  if (!user) {
    throw new Error("参加するには早稲田メールでログインしてください。");
  }

  const db = getDb();
  const [circle] = await db
    .select({ id: circles.id, name: circles.name, status: circles.status })
    .from(circles)
    .where(eq(circles.id, circleId))
    .limit(1);

  if (circle?.status !== "approved") {
    throw new Error("このサークルはまだ承認されていないため参加できません。");
  }

  const existing = await db
    .select({ id: circleMembers.id })
    .from(circleMembers)
    .where(
      and(
        eq(circleMembers.circleId, circle.id),
        eq(circleMembers.userId, user.id),
      ),
    )
    .limit(1);

  if (existing.length === 0) {
    await db.insert(circleMembers).values({
      circleId: circle.id,
      userId: user.id,
      role: "member",
    });
  }

  revalidatePath("/circles");
  revalidatePath("/mypage");
  revalidatePath("/admin");
  return { ok: true as const, circleName: circle.name };
}

/** 3) 管理者：サークル申請を承認 */
export async function approveCircle(circleId: number) {
  await requireAdminUser();
  const db = getDb();

  const [circle] = await db
    .select()
    .from(circles)
    .where(eq(circles.id, circleId))
    .limit(1);

  if (!circle) {
    throw new Error("対象のサークルが見つかりません。");
  }

  await db
    .update(circles)
    .set({ status: "approved" })
    .where(eq(circles.id, circleId));

  await db.insert(notifications).values({
    userId: circle.leaderUserId,
    circleId: circle.id,
    title: `「${circle.name}」の申請が承認されました`,
    body: `招待リンクが有効になりました。サークルメンバーに共有して目標 ${circle.targetReviews} 件を目指しましょう！`,
  });

  revalidatePath("/admin");
  revalidatePath("/circles");
  revalidatePath("/mypage");
}

/** 4) 管理者：サークル申請を却下 */
export async function rejectCircle(circleId: number, reason?: string) {
  await requireAdminUser();
  const db = getDb();

  const [circle] = await db
    .select()
    .from(circles)
    .where(eq(circles.id, circleId))
    .limit(1);

  if (!circle) {
    throw new Error("対象のサークルが見つかりません。");
  }

  await db
    .update(circles)
    .set({ status: "rejected" })
    .where(eq(circles.id, circleId));

  await db.insert(notifications).values({
    userId: circle.leaderUserId,
    circleId: circle.id,
    title: `「${circle.name}」の申請について`,
    body: reason?.trim()
      ? `申請が見送りとなりました。理由：${reason.trim()}`
      : "今回の申請は見送りとなりました。内容をご確認のうえ再度ご申請ください。",
  });

  revalidatePath("/admin");
  revalidatePath("/circles");
  revalidatePath("/mypage");
}

/** 5) 管理者または代表者：目標数・締切・Discord Webhook・アイコンを更新 */
export async function updateCircleSettings(
  circleId: number,
  input: {
    targetReviews: number;
    deadline?: string | null;
    webhookUrl?: string | null;
    iconUrl?: string | null;
  },
) {
  const user = await getCurrentDbUser();
  if (!user) throw new Error("ログインが必要です。");

  const db = getDb();
  const [circle] = await db
    .select()
    .from(circles)
    .where(eq(circles.id, circleId))
    .limit(1);

  if (!circle) throw new Error("サークルが見つかりません。");
  if (!user.isAdmin && circle.leaderUserId !== user.id) {
    throw new Error("設定を変更する権限がありません。");
  }

  const targetReviews = Math.min(
    1000,
    Math.max(5, Math.round(Number(input.targetReviews) || circle.targetReviews)),
  );
  const webhookUrl = input.webhookUrl?.trim() || null;
  if (webhookUrl && !isValidDiscordWebhook(webhookUrl)) {
    throw new Error("Discord Webhook URL の形式が正しくありません。");
  }

  const deadlineDate =
    input.deadline && !Number.isNaN(Date.parse(input.deadline))
      ? new Date(input.deadline)
      : null;

  // iconUrl が渡された場合のみ上書き（未指定なら既存アイコンを保持）
  const nextIconUrl =
    input.iconUrl !== undefined
      ? sanitizeIconUrl(input.iconUrl)
      : circle.iconUrl;

  await db
    .update(circles)
    .set({
      targetReviews,
      deadline: deadlineDate,
      webhookUrl,
      iconUrl: nextIconUrl,
    })
    .where(eq(circles.id, circleId));

  revalidatePath("/admin");
  revalidatePath("/circles");
  revalidatePath("/mypage");
}

/** 6) 管理者：目標未達のサークルへ通知を送る */
export async function sendCircleReminder(input: {
  circleId: number;
  title: string;
  body: string;
  target: "leader" | "all";
  alsoDiscord?: boolean;
}) {
  await requireAdminUser();
  const db = getDb();

  const [circle] = await db
    .select()
    .from(circles)
    .where(eq(circles.id, input.circleId))
    .limit(1);

  if (!circle) throw new Error("対象のサークルが見つかりません。");

  const title = input.title.trim();
  const body = input.body.trim();
  if (!title || !body) {
    throw new Error("件名と本文を入力してください。");
  }

  let recipientIds: number[] = [circle.leaderUserId];
  if (input.target === "all") {
    const members = await db
      .select({ userId: circleMembers.userId })
      .from(circleMembers)
      .where(eq(circleMembers.circleId, circle.id));
    recipientIds = Array.from(
      new Set([circle.leaderUserId, ...members.map((m) => m.userId)]),
    );
  }

  await db.insert(notifications).values(
    recipientIds.map((uid) => ({
      userId: uid,
      circleId: circle.id,
      title,
      body,
    })),
  );

  let discordSent = false;
  if (
    input.alsoDiscord &&
    circle.webhookUrl &&
    isValidDiscordWebhook(circle.webhookUrl)
  ) {
    try {
      const res = await fetch(circle.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `📢 **${title}**\n${body}`,
        }),
      });
      discordSent = res.ok;
    } catch {
      discordSent = false;
    }
  }

  revalidatePath("/circles");
  revalidatePath("/admin");
  return {
    ok: true as const,
    sentCount: recipientIds.length,
    discordSent,
  };
}

/** 7) ユーザー：通知を既読にする */
export async function markNotificationRead(notificationId: number) {
  const user = await getCurrentDbUser();
  if (!user) return;

  const db = getDb();
  await db
    .update(notifications)
    .set({ isRead: true })
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, user.id),
      ),
    );

  revalidatePath("/circles");
}

/** 8) 管理者：他ユーザーの管理者権限を切り替え */
export async function toggleUserAdminRole(targetUserId: number) {
  const admin = await requireAdminUser();
  if (admin.id === targetUserId) {
    throw new Error("自分自身の管理者権限は変更できません。");
  }

  const db = getDb();
  const [target] = await db
    .select({ id: users.id, email: users.email, role: users.role })
    .from(users)
    .where(eq(users.id, targetUserId))
    .limit(1);

  if (!target) throw new Error("対象ユーザーが見つかりません。");
  if (isEnvAdminEmail(target.email)) {
    throw new Error("環境変数で固定された管理者の権限は変更できません。");
  }

  const nextRole = target.role === "admin" ? "user" : "admin";
  await db
    .update(users)
    .set({ role: nextRole })
    .where(eq(users.id, targetUserId));

  revalidatePath("/admin");
  return { ok: true as const, nextRole };
}

/** 9) メンバー：参加中のサークルから脱退する */
export async function leaveCircle(circleId: number) {
  const user = await getCurrentDbUser();
  if (!user) {
    throw new Error("早稲田メールでログインしてください。");
  }

  const db = getDb();
  const [circle] = await db
    .select({
      id: circles.id,
      name: circles.name,
      leaderUserId: circles.leaderUserId,
    })
    .from(circles)
    .where(eq(circles.id, circleId))
    .limit(1);

  if (!circle) {
    throw new Error("対象のサークルが見つかりません。");
  }

  if (circle.leaderUserId === user.id) {
    throw new Error("代表者はサークルから脱退できません。");
  }

  await db
    .delete(circleMembers)
    .where(
      and(
        eq(circleMembers.circleId, circleId),
        eq(circleMembers.userId, user.id),
      ),
    );

  revalidatePath("/circles");
  revalidatePath("/mypage");
  revalidatePath("/admin");
  return { ok: true as const, circleName: circle.name };
}