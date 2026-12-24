import { desc, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { circleMembers, circles, reviews, users } from "@/db/schema";

const MIN_VALID_REVIEW_LENGTH = 10;

export type CircleMemberProgress = {
  userId: number;
  name: string;
  email: string;
  role: string;
  reviewCount: number;
};

export type CircleWithProgress = {
  id: number;
  name: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  inviteCode: string;
  targetReviews: number;
  deadline: string | null;
  iconUrl: string | null;
  webhookUrl: string;
  createdAt: string;
  leaderUserId: number;
  leaderName: string;
  leaderEmail: string;
  memberCount: number;
  reviewCount: number;
  remainingReviews: number;
  achievementRate: number;
  isAchieved: boolean;
  members: CircleMemberProgress[];
};

export function isEnvAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const raw = process.env.ADMIN_EMAILS ?? "";
  const list = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}

export async function getCurrentDbUser() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return null;

  const db = getDb();
  const [dbUser] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!dbUser) return null;

  return {
    ...dbUser,
    isAdmin: dbUser.role === "admin" || isEnvAdminEmail(dbUser.email),
  };
}

export async function requireAdminUser() {
  const user = await getCurrentDbUser();
  if (!user?.isAdmin) {
    throw new Error("管理者権限が必要です。");
  }
  return user;
}

/** 全サークル（または特定ユーザーの所属サークル）の進捗を一括集計 */
export async function getAllCirclesWithProgress(): Promise<
  CircleWithProgress[]
> {
  const db = getDb();

  const [allCircles, allMembers, allUsers, allReviews] = await Promise.all([
    db.select().from(circles).orderBy(desc(circles.createdAt)),
    db.select().from(circleMembers),
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
      })
      .from(users),
    db
      .select({
        id: reviews.id,
        userId: reviews.userId,
        text: reviews.text,
      })
      .from(reviews),
  ]);

  const userMap = new Map(allUsers.map((u) => [u.id, u]));

  // ユーザーごとの有効口コミ数（本文10文字以上）
  const validReviewCountByUser = new Map<number, number>();
  for (const r of allReviews) {
    if (!r.userId) continue;
    if (r.text.trim().length < MIN_VALID_REVIEW_LENGTH) continue;
    validReviewCountByUser.set(
      r.userId,
      (validReviewCountByUser.get(r.userId) ?? 0) + 1,
    );
  }

  return allCircles.map((circle) => {
    const leader = userMap.get(circle.leaderUserId);
    const membersRaw = allMembers.filter((m) => m.circleId === circle.id);

    const members: CircleMemberProgress[] = membersRaw
      .map((m) => {
        const u = userMap.get(m.userId);
        return {
          userId: m.userId,
          name: u?.name || u?.email || "早大生",
          email: u?.email || "",
          role: m.role,
          reviewCount: validReviewCountByUser.get(m.userId) ?? 0,
        };
      })
      .sort((a, b) => b.reviewCount - a.reviewCount);

    const reviewCount = members.reduce((sum, m) => sum + m.reviewCount, 0);
    const target = Math.max(1, circle.targetReviews);
    const remainingReviews = Math.max(0, target - reviewCount);
    const achievementRate = Math.min(100, Math.round((reviewCount / target) * 100));

    return {
      id: circle.id,
      name: circle.name,
      description: circle.description ?? "",
      status:
        circle.status === "approved" || circle.status === "rejected"
          ? circle.status
          : "pending",
      inviteCode: circle.inviteCode,
      targetReviews: target,
      deadline: circle.deadline
        ? new Date(circle.deadline).toISOString().slice(0, 10)
        : null,
      iconUrl: circle.iconUrl ?? null,
      webhookUrl: circle.webhookUrl ?? "",
      createdAt: new Date(circle.createdAt).toLocaleDateString("ja-JP"),
      leaderUserId: circle.leaderUserId,
      leaderName: leader?.name || leader?.email || "不明",
      leaderEmail: leader?.email || "",
      memberCount: members.length,
      reviewCount,
      remainingReviews,
      achievementRate,
      isAchieved: reviewCount >= target,
      members,
    };
  });
}