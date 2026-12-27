import { and, count, eq } from "drizzle-orm";
import { GraduationCap, ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/auth";
import HeaderSearch from "@/components/HeaderSearch";
import MobileBottomNav from "@/components/MobileBottomNav";
import { Toaster } from "@/components/ui/sonner";
import { getDb } from "@/db";
import { notifications } from "@/db/schema";
import { getCurrentDbUser } from "@/lib/circles";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "早大単位ナビ",
  description: "早稲田の授業の口コミ・評価サイト",
};

async function getHeaderUserMeta() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return { user: null, isAdmin: false, unreadCount: 0 };
  }

  let isAdmin = false;
  let unreadCount = 0;

  try {
    const dbUser = await getCurrentDbUser();
    if (dbUser) {
      isAdmin = dbUser.isAdmin;
      const db = getDb();
      const [row] = await db
        .select({ value: count() })
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, dbUser.id),
            eq(notifications.isRead, false),
          ),
        );
      unreadCount = row?.value ?? 0;
    }
  } catch {
    // テーブル反映前でもヘッダー描画が落ちないように保護
  }

  return { user, isAdmin, unreadCount };
}

async function HeaderAuthMenu() {
  const { user, isAdmin, unreadCount } = await getHeaderUserMeta();

  if (user) {
    return (
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        {/* PCのみヘッダー表示（スマホは下部ボトムナビへ） */}
        <Link
          href="/circles"
          className="relative hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 sm:inline-flex"
        >
          <Users className="h-4 w-4 text-zinc-400" />
          <span>サークル</span>
          {unreadCount > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#8e1728] px-1 text-[10px] font-bold text-white tabular-nums">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>

        {isAdmin && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-zinc-800 sm:px-3"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>管理</span>
          </Link>
        )}

        <Link
          href="/mypage"
          className="hidden rounded-full px-3 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 sm:inline-flex"
        >
          マイページ
        </Link>

        <Link
          href="/login"
          title={user.name ?? user.email ?? "アカウント"}
          className="group relative flex items-center rounded-full ring-2 ring-transparent transition hover:ring-[#8e1728]/30"
        >
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name ?? "プロフィール写真"}
              width={34}
              height={34}
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-full border border-zinc-200 object-cover sm:h-8.5 sm:w-8.5"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8e1728] text-xs font-bold text-white sm:h-8.5 sm:w-8.5">
              {(user.name ?? user.email ?? "W").slice(0, 1).toUpperCase()}
            </div>
          )}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Link
        href="/circles"
        className="hidden items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 sm:inline-flex"
      >
        <Users className="h-4 w-4 text-zinc-400" />
        サークル
      </Link>
      <Link
        href="/login"
        className="rounded-full px-3 py-1.5 text-xs font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 sm:px-3.5 sm:text-sm sm:font-medium"
      >
        ログイン
      </Link>
      <Link
        href="/register"
        className="rounded-full bg-[#8e1728] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#731220] active:scale-[0.98] sm:px-4 sm:text-sm"
      >
        新規登録
      </Link>
    </div>
  );
}

async function MobileBottomNavSection() {
  const { user, unreadCount } = await getHeaderUserMeta();
  return <MobileBottomNav unreadCount={unreadCount} isLoggedIn={Boolean(user)} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${notoSansJP.className} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900 selection:bg-[#8e1728]/15 selection:text-[#8e1728]">
        <header className="sticky top-0 z-40 border-t-[3px] border-t-[#8e1728] border-b border-b-zinc-200/80 bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3.5 sm:h-16 sm:gap-4 sm:px-6">
            <Link
              href="/"
              className="group flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8e1728] text-white shadow-xs transition-transform group-hover:scale-105">
                <GraduationCap className="h-4.5 w-4.5" />
              </span>
              <div className="flex flex-col leading-none">
                <span className="text-[15px] font-bold tracking-tight text-zinc-900 sm:text-base">
                  早大単位ナビ
                </span>
                <span className="mt-0.5 hidden text-[10px] font-medium tracking-wider text-zinc-400 sm:block">
                  WASEDA COURSE REVIEW
                </span>
              </div>
            </Link>

            <HeaderSearch />

            <div className="flex shrink-0 items-center">
              <Suspense
                fallback={
                  <div className="h-8 w-20 animate-pulse rounded-full bg-zinc-200/70 sm:h-8.5 sm:w-24" />
                }
              >
                <HeaderAuthMenu />
              </Suspense>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-3.5 py-5 sm:px-6 sm:py-8">
          {children}
        </main>

        <footer className="mt-auto border-t border-zinc-200/80 bg-white pb-16 sm:pb-0">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
            <div className="flex flex-col items-center gap-1 sm:items-start">
              <span className="text-sm font-bold tracking-tight text-zinc-900">
                早大単位ナビ
              </span>
              <p className="text-xs text-zinc-400">
                &copy; 2026 早大単位ナビ All rights reserved.
              </p>
            </div>
            <nav className="flex flex-wrap justify-center gap-6 text-xs font-medium text-zinc-500">
              <Link
                href="/terms"
                className="transition-colors hover:text-[#8e1728]"
              >
                利用規約
              </Link>
              <Link
                href="/privacy"
                className="transition-colors hover:text-[#8e1728]"
              >
                プライバシーポリシー
              </Link>
              <Link
                href="/contact"
                className="transition-colors hover:text-[#8e1728]"
              >
                お問い合わせ
              </Link>
            </nav>
          </div>
        </footer>

        {/* スマホ専用 下部固定ナビゲーション */}
        <Suspense fallback={null}>
          <MobileBottomNavSection />
        </Suspense>

        <Toaster richColors position="bottom-right" />
      </body>
    </html>
  );
}