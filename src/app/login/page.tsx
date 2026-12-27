import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  LogOut,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { auth, signIn, signOut } from "@/auth";

function getSafeRedirectTo(callbackUrl?: string): string {
  if (!callbackUrl) return "/";
  if (callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")) {
    return callbackUrl;
  }
  return "/";
}

async function LoginCardContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const [session, { error, callbackUrl }] = await Promise.all([
    auth(),
    searchParams,
  ]);
  const user = session?.user;
  const redirectTo = getSafeRedirectTo(callbackUrl);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
      {/* 上部のブランドヘッダー帯 */}
      <div className="border-b border-zinc-100 bg-gradient-to-b from-[#8e1728]/[0.06] to-white px-6 pt-8 pb-6 text-center sm:px-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8e1728] text-white shadow-xs">
          <GraduationCap className="h-6 w-6" />
        </div>
        <p className="mt-3 text-[11px] font-bold tracking-wider text-[#8e1728]">
          WASEDA ACCOUNT
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
          {user ? "アカウント情報" : "早大単位ナビにログイン"}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
          {user
            ? "早稲田大学のアカウントでログイン中です"
            : "早稲田大学のメールアドレス（@waseda.jp など）でログインしてください"}
        </p>
      </div>

      {/* メインエリア */}
      <div className="space-y-5 p-6 sm:p-8">
        {/* エラー表示 */}
        {error === "AccessDenied" && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#8e1728]/20 bg-[#fdf2f4] p-3.5 text-left text-xs leading-relaxed font-medium text-[#8e1728]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-bold">ログインできませんでした</p>
              <p className="mt-0.5 text-[#8e1728]/85">
                早稲田大学のメールアドレス（@waseda.jp / @*.waseda.jp）以外は利用できません。別のアカウントを選び直してください。
              </p>
            </div>
          </div>
        )}

        {user ? (
          <div className="space-y-4">
            {/* ログイン中のプロフィール表示 */}
            <div className="flex items-center gap-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? "プロフィール写真"}
                  width={44}
                  height={44}
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 shrink-0 rounded-full border border-zinc-200 object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#8e1728] text-sm font-bold text-white">
                  {(user.name ?? user.email ?? "W").slice(0, 1).toUpperCase()}
                </div>
              )}

              <div className="min-w-0 flex-1 text-left">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-bold text-zinc-900">
                    {user.name ?? "早稲田ユーザー"}
                  </p>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                </div>
                <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-zinc-500">
                  <Mail className="h-3 w-3 shrink-0 text-zinc-400" />
                  <span className="truncate">{user.email}</span>
                </p>
              </div>
            </div>

            {/* 招待リンク経由ならそちらへ戻るボタンを優先表示 */}
            <Link
              href={redirectTo === "/" ? "/mypage" : redirectTo}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#8e1728] text-sm font-bold text-white shadow-xs transition-all hover:bg-[#731220] active:scale-[0.99]"
            >
              <User className="h-4 w-4" />
              {redirectTo.startsWith("/join/")
                ? "サークル招待ページに戻る"
                : "マイページへ進む"}
            </Link>

            {/* ログアウトボタン */}
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white text-sm font-bold text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900"
              >
                <LogOut className="h-4 w-4 text-zinc-500" />
                ログアウト
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Google ログインボタン（callbackUrl を引き継ぐ） */}
            <form
              action={async () => {
                "use server";
                await signIn("google", { redirectTo });
              }}
            >
              <button
                type="submit"
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#8e1728] px-4 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#731220] active:scale-[0.99]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.02c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.95H1.3v3.12A12 12 0 0 0 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.3 14.27a7.2 7.2 0 0 1 0-4.54V6.61H1.3a12 12 0 0 0 0 10.78l4-3.12z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.61l4 3.12c.94-2.84 3.58-4.96 6.7-4.96z"
                    />
                  </svg>
                </span>
                早稲田メール（Google）でログイン
              </button>
            </form>

            {/* 安心感の補足ボックス */}
            <div className="flex items-start gap-2.5 rounded-xl bg-zinc-50 p-3.5 text-left text-xs leading-relaxed text-zinc-500">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
              <p>
                口コミの信頼性を保つため、早稲田大学ドメインのアカウント限定で認証を行っています。
              </p>
            </div>
          </div>
        )}

        {/* トップへ戻るリンク */}
        <div className="border-t border-zinc-100 pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-[#8e1728]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            トップページに戻る
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  return (
    <div className="flex min-h-[calc(100vh-15rem)] items-center justify-center py-4">
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-md animate-pulse rounded-2xl border border-zinc-200/80 bg-white shadow-xs" />
        }
      >
        <LoginCardContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}