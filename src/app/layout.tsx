import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "早大単位ナビ（仮）",
  description: "早稲田の授業の口コミ・評価サイト",
};

async function HeaderAuthMenu() {
  const session = await auth();
  const user = session?.user;

  if (user) {
    return (
      <Link
        href="/login"
        title={user.name ?? user.email ?? "アカウント"}
        className="ml-1 flex items-center"
      >
        {user.image ? (
          <Image
  src={user.image}
  alt={user.name ?? "プロフィール写真"}
  width={32}
  height={32}
  referrerPolicy="no-referrer"
  className="h-8 w-8 rounded-full border-2 border-white object-cover shadow-sm"
/>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-white text-xs font-bold text-[#8e1728] shadow-sm">
            {(user.name ?? user.email ?? "W").slice(0, 1).toUpperCase()}
          </div>
        )}
      </Link>
    );
  }

  return (
    <>
      <Link
        href="/login"
        className="cursor-pointer rounded px-0.75 py-1.5 hover:bg-white/10"
      >
        <span className="cursor-pointer rounded bg-white px-3 py-1.5 text-[#8e1728] shadow-sm">
          ログイン
        </span>
      </Link>
      <Link
        href="/register"
        className="cursor-pointer rounded px-0.75 py-1.5 hover:bg-white/10"
      >
        <span className="cursor-pointer rounded bg-white px-3 py-1.5 text-[#8e1728] shadow-sm">
          新規登録
        </span>
      </Link>
    </>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-zinc-100 text-zinc-900">
        {/* ヘッダーをえんじ色(#8e1728)に変更 */}
        <header className="bg-[#8e1728] text-white shadow-sm">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 gap-4">
            <Link
              href="/"
              className="font-bold text-lg tracking-wide whitespace-nowrap"
            >
              ◆ 早大単位ナビ
            </Link>

            {/* ヘッダー内の検索バーを追加 */}
            <div className="hidden sm:block flex-1 max-w-xs">
              <input
                type="text"
                placeholder="🔍 授業名・教員名で検索"
                className="w-full rounded bg-white px-3 py-1 text-xs text-zinc-800 placeholder-zinc-400 focus:outline-none"
              />
            </div>

            {/* ヘッダーの右にあるログインボタンなどを追加 */}
            <div className="flex items-center gap-1 text-xs font-bold">
              <Link
                href="/mypage"
                className="cursor-pointer rounded px-0.75 py-1.5 hover:bg-white/10"
              >
                <span className="cursor-pointer rounded bg-white px-3 py-1.5 text-[#8e1728] shadow-sm">
                  マイページ
                </span>
              </Link>

              <Suspense fallback={<div className="h-8 w-8" />}>
                <HeaderAuthMenu />
              </Suspense>
            </div>
          </div>
        </header>

        {/* メイン画面（ここに page.tsx の中身が入る） */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
          {children}
        </main>

        {/* フッターを追加 */}
        <footer className="bg-zinc-800 text-zinc-400 py-6">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
            <p className="text-xs">
              &copy; 2026 早大単位ナビ All rights reserved.
            </p>
            <div className="flex gap-4 text-xs">
              <Link
                href="/terms"
                className="hover:text-white transition-colors"
              >
                利用規約
              </Link>
              <Link
                href="/privacy"
                className="hover:text-white transition-colors"
              >
                プライバシーポリシー
              </Link>
              <Link
                href="/contact"
                className="hover:text-white transition-colors"
              >
                お問い合わせ
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}