import { eq } from "drizzle-orm";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { getDb } from "@/db";
import { users } from "@/db/schema";

// @waseda.jp または @◯◯.waseda.jp のみを許可
const WASEDA_EMAIL_REGEX = /^[^@]+@([a-z0-9-]+\.)?waseda\.jp$/i;

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      const email = user.email;
      // 早稲田メール以外はログイン拒否
      if (!email || !WASEDA_EMAIL_REGEX.test(email)) {
        return false;
      }

      // 初回ログインなら Neon の users テーブルに自動登録
      const db = getDb();
      const [existing] = await db
        .select()
        .from(users)
        .where(eq(users.email, email));

      if (!existing) {
        await db.insert(users).values({
          email,
          name: user.name ?? "早稲田生",
        });
      }

      return true;
    },
  },
  pages: {
    signIn: "/login",
  },
});