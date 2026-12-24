import { desc } from "drizzle-orm";
import { ArrowLeft, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import AdminDashboardClient, {
  type AdminUserRow,
} from "@/components/AdminDashboardClient";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import {
  getAllCirclesWithProgress,
  getCurrentDbUser,
  isEnvAdminEmail,
} from "@/lib/circles";

async function AdminContent() {
  const user = await getCurrentDbUser();

  if (!user || !user.isAdmin) {
    return (
      <section className="mx-auto max-w-lg rounded-2xl border border-zinc-200/80 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-zinc-900">
          管理者権限が必要です
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          このページは運営メンバー専用です。管理者としてアクセスするには、`.env.local`
          の `ADMIN_EMAILS` に自分の早稲田メールアドレスを追加するか、既存管理者から権限を付与してもらってください。
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-full bg-zinc-900 px-5 py-2 text-xs font-bold text-white"
        >
          トップページに戻る
        </Link>
      </section>
    );
  }

  const db = getDb();
  const [allCircles, allUsers] = await Promise.all([
    getAllCirclesWithProgress(),
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      })
      .from(users)
      .orderBy(desc(users.id)),
  ]);

  const adminUsers: AdminUserRow[] = allUsers.map((u) => ({
    id: u.id,
    name: u.name || u.email,
    email: u.email,
    role: u.role === "admin" || isEnvAdminEmail(u.email) ? "admin" : "user",
    isEnvFixed: isEnvAdminEmail(u.email),
  }));

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-linear-to-r from-zinc-900 to-[#8e1728] p-6 text-white">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-white/80">
              <ShieldCheck className="h-3.5 w-3.5" />
              ADMIN DASHBOARD
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight">
              早大単位ナビ 管理者ダッシュボード
            </h1>
            <p className="mt-1 text-xs text-white/80">
              サークル申請の承認、目標レビュー数の進捗監視、未達サークルへのリマインド通知を一元管理できます。
            </p>
          </div>
          <Link
            href="/circles"
            className="rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/25"
          >
            サークル画面を見る
          </Link>
        </div>
      </section>

      <AdminDashboardClient
        currentAdminId={user.id}
        circles={allCircles}
        users={adminUsers}
      />
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          トップページに戻る
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-28 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
            <div className="h-80 animate-pulse rounded-2xl border border-zinc-200/80 bg-white" />
          </div>
        }
      >
        <AdminContent />
      </Suspense>
    </div>
  );
}