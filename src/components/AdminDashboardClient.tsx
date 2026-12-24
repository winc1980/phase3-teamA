"use client";

import {
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Pencil,
  Search,
  Send,
  Shield,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  approveCircle,
  rejectCircle,
  sendCircleReminder,
  toggleUserAdminRole,
  updateCircleSettings,
} from "@/app/actions/circles";
import { CircleAvatar } from "@/components/CircleAvatar";
import type { CircleWithProgress } from "@/lib/circles";

export type AdminUserRow = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
  isEnvFixed: boolean;
};

type AdminDashboardClientProps = {
  currentAdminId: number;
  circles: CircleWithProgress[];
  users: AdminUserRow[];
};

export default function AdminDashboardClient({
  currentAdminId,
  circles,
  users,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [tab, setTab] = useState<"progress" | "pending" | "users">("progress");
  const [onlyUnachieved, setOnlyUnachieved] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [pendingSearch, setPendingSearch] = useState("");
  const [sortBy, setSortBy] = useState<"rateAsc" | "rateDesc" | "remainingDesc">(
    "rateAsc",
  );

  // 通知送信モーダル
  const [notifyCircle, setNotifyCircle] = useState<CircleWithProgress | null>(
    null,
  );
  const [notifyTitle, setNotifyTitle] = useState("");
  const [notifyBody, setNotifyBody] = useState("");
  const [notifyTarget, setNotifyTarget] = useState<"leader" | "all">("leader");
  const [alsoDiscord, setAlsoDiscord] = useState(true);

  // 目標インライン編集
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTarget, setEditTarget] = useState("");
  const [editDeadline, setEditDeadline] = useState("");

  const pendingCircles = circles.filter((c) => c.status === "pending");
  const approvedCircles = circles.filter((c) => c.status === "approved");
  const achievedCount = approvedCircles.filter((c) => c.isAchieved).length;
  const unachievedCount = approvedCircles.length - achievedCount;

  const filteredApproved = approvedCircles
    .filter((c) => (!onlyUnachieved ? true : !c.isAchieved))
    .filter((c) => {
      const q = searchText.trim().toLowerCase();
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.leaderName.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === "rateAsc") return a.achievementRate - b.achievementRate;
      if (sortBy === "rateDesc") return b.achievementRate - a.achievementRate;
      return b.remainingReviews - a.remainingReviews;
    });

  const filteredPending = pendingCircles.filter((c) => {
    const q = pendingSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.leaderName.toLowerCase().includes(q) ||
      c.leaderEmail.toLowerCase().includes(q)
    );
  });

  const openNotifyModal = (circle: CircleWithProgress) => {
    setNotifyCircle(circle);
    setNotifyTitle(
      `【リマインド】${circle.name}：目標まであと${circle.remainingReviews}件`,
    );
    setNotifyBody(
      [
        `現在の口コミ投稿数は ${circle.reviewCount} / ${circle.targetReviews} 件（達成率 ${circle.achievementRate}%）です。`,
        circle.remainingReviews > 0
          ? `目標達成まであと ${circle.remainingReviews} 件となっています。`
          : "目標達成ありがとうございます！",
        circle.deadline ? `締切は ${circle.deadline} です。` : "",
        "サークル内での呼びかけをお願いいたします！",
      ]
        .filter(Boolean)
        .join("\n"),
    );
    setNotifyTarget("leader");
    setAlsoDiscord(Boolean(circle.webhookUrl));
  };

  const handleSendReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyCircle) return;

    startTransition(async () => {
      try {
        const res = await sendCircleReminder({
          circleId: notifyCircle.id,
          title: notifyTitle,
          body: notifyBody,
          target: notifyTarget,
          alsoDiscord,
        });
        toast.success(
          `アプリ内通知を${res.sentCount}名に送信しました${res.discordSent ? "（Discordにも送信済み）" : ""}`,
        );
        setNotifyCircle(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "送信に失敗しました");
      }
    });
  };

  const handleApprove = (circleId: number) => {
    startTransition(async () => {
      try {
        await approveCircle(circleId);
        toast.success("サークルを承認し、招待リンクを有効化しました");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "承認に失敗しました");
      }
    });
  };

  const handleReject = (circleId: number) => {
    startTransition(async () => {
      try {
        await rejectCircle(circleId);
        toast.success("申請を見送りにしました");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "処理に失敗しました");
      }
    });
  };

  const handleSaveGoal = (circle: CircleWithProgress) => {
    startTransition(async () => {
      try {
        await updateCircleSettings(circle.id, {
          targetReviews: Number(editTarget),
          deadline: editDeadline || null,
          webhookUrl: circle.webhookUrl || null,
        });
        toast.success("目標設定を更新しました");
        setEditingId(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "更新に失敗しました");
      }
    });
  };

  const handleToggleRole = (targetUserId: number) => {
    startTransition(async () => {
      try {
        const res = await toggleUserAdminRole(targetUserId);
        toast.success(
          res.nextRole === "admin"
            ? "管理者権限を付与しました"
            : "管理者権限を解除しました",
        );
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "変更に失敗しました");
      }
    });
  };

  const copyInviteUrl = async (code: string) => {
    const url = `${window.location.origin}/join/${code}`;
    await navigator.clipboard.writeText(url);
    toast.success("招待URLをコピーしました");
  };

  return (
    <div className="space-y-6">
      {/* サマリーカード */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold text-zinc-400">承認待ち申請</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600 tabular-nums">
            {pendingCircles.length}
            <span className="ml-1 text-xs font-medium text-zinc-400">件</span>
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold text-zinc-400">承認済みサークル</p>
          <p className="mt-1 text-2xl font-extrabold text-zinc-900 tabular-nums">
            {approvedCircles.length}
            <span className="ml-1 text-xs font-medium text-zinc-400">団体</span>
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold text-zinc-400">目標達成済み</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600 tabular-nums">
            {achievedCount}
            <span className="ml-1 text-xs font-medium text-zinc-400">団体</span>
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold text-zinc-400">
            未達成（要フォロー）
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#8e1728] tabular-nums">
            {unachievedCount}
            <span className="ml-1 text-xs font-medium text-zinc-400">団体</span>
          </p>
        </div>
      </div>

      {/* タブ切り替え */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-zinc-200/80 bg-white p-1.5 shadow-xs">
        <button
          type="button"
          onClick={() => setTab("progress")}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
            tab === "progress"
              ? "bg-[#8e1728] text-white shadow-2xs"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
        >
          <Users className="h-4 w-4" />
          進捗・通知管理（{approvedCircles.length}）
        </button>
        <button
          type="button"
          onClick={() => setTab("pending")}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
            tab === "pending"
              ? "bg-[#8e1728] text-white shadow-2xs"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
        >
          <Clock className="h-4 w-4" />
          承認待ち申請（{pendingCircles.length}）
        </button>
        <button
          type="button"
          onClick={() => setTab("users")}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
            tab === "users"
              ? "bg-[#8e1728] text-white shadow-2xs"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
        >
          <Shield className="h-4 w-4" />
          権限管理（{users.length}）
        </button>
      </div>

      {/* タブ1：進捗＆通知管理 */}
      {tab === "progress" && (
        <section className="space-y-4">
          {/* フィルターバー */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
            <div className="relative min-w-52 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="サークル名・代表者名で絞り込み..."
                aria-label="承認済みサークルを検索"
                className="h-9 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pr-3 pl-9 text-xs focus:border-[#8e1728]/50 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyUnachieved((v) => !v)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  onlyUnachieved
                    ? "border-[#8e1728] bg-[#8e1728] text-white"
                    : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100"
                }`}
              >
                未達成のみ表示
              </button>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "rateAsc" | "rateDesc" | "remainingDesc",
                  )
                }
                aria-label="並び替え"
                className="h-9 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700"
              >
                <option value="rateAsc">達成率が低い順</option>
                <option value="rateDesc">達成率が高い順</option>
                <option value="remainingDesc">残り件数が多い順</option>
              </select>
            </div>
          </div>

          {filteredApproved.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center text-xs text-zinc-500 shadow-xs">
              表示するサークルがありません
            </div>
          ) : (
            <div className="space-y-3">
              {filteredApproved.map((circle) => {
                const isEditing = editingId === circle.id;
                return (
                  <div
                    key={circle.id}
                    className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <CircleAvatar
                          name={circle.name}
                          iconUrl={circle.iconUrl}
                          size="sm"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-zinc-900">
                              {circle.name}
                            </h3>
                            {circle.isAchieved ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                達成済み
                              </span>
                            ) : (
                              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                                あと {circle.remainingReviews} 件
                              </span>
                            )}
                            {circle.webhookUrl && (
                              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                                Discord連携あり
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500">
                            代表：{circle.leaderName}（{circle.leaderEmail}） /
                            メンバー：{circle.memberCount}人
                            {circle.deadline ? ` / 締切：${circle.deadline}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyInviteUrl(circle.inviteCode)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-bold text-zinc-600 hover:bg-zinc-50"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          招待URL
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingId(null);
                            } else {
                              setEditingId(circle.id);
                              setEditTarget(String(circle.targetReviews));
                              setEditDeadline(circle.deadline ?? "");
                            }
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-bold text-zinc-600 hover:bg-zinc-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          目標変更
                        </button>
                        <button
                          type="button"
                          onClick={() => openNotifyModal(circle)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#8e1728] px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-[#731220]"
                        >
                          <BellRing className="h-3.5 w-3.5" />
                          通知を送る
                        </button>
                      </div>
                    </div>

                    {/* 進捗バー */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                        <span className="text-zinc-500">進捗</span>
                        <span className="text-zinc-900">
                          {circle.reviewCount} / {circle.targetReviews} 件（
                          {circle.achievementRate}%）
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className={`h-full rounded-full ${
                            circle.isAchieved
                              ? "bg-emerald-500"
                              : circle.achievementRate < 40
                                ? "bg-rose-500"
                                : "bg-amber-500"
                          }`}
                          style={{ width: `${circle.achievementRate}%` }}
                        />
                      </div>
                    </div>

                    {/* 目標インライン編集 */}
                    {isEditing && (
                      <div className="mt-3 flex flex-wrap items-end gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                        <div>
                          <label
                            htmlFor={`admin-edit-target-${circle.id}`}
                            className="mb-1 block text-[11px] font-bold text-zinc-600"
                          >
                            目標レビュー数
                          </label>
                          <input
                            id={`admin-edit-target-${circle.id}`}
                            type="number"
                            min={5}
                            max={1000}
                            value={editTarget}
                            onChange={(e) => setEditTarget(e.target.value)}
                            className="h-8 w-28 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`admin-edit-deadline-${circle.id}`}
                            className="mb-1 block text-[11px] font-bold text-zinc-600"
                          >
                            締切日
                          </label>
                          <input
                            id={`admin-edit-deadline-${circle.id}`}
                            type="date"
                            value={editDeadline}
                            onChange={(e) => setEditDeadline(e.target.value)}
                            className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleSaveGoal(circle)}
                          className="h-8 cursor-pointer rounded-lg bg-[#8e1728] px-3.5 text-xs font-bold text-white hover:bg-[#731220] disabled:opacity-50"
                        >
                          保存
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* タブ2：承認待ち申請 */}
      {tab === "pending" && (
        <section className="space-y-3">
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={pendingSearch}
                onChange={(e) => setPendingSearch(e.target.value)}
                placeholder="申請中のサークル名・代表者名・メールで検索..."
                aria-label="申請中のサークルを検索"
                className="h-9 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pr-3 pl-9 text-xs focus:border-[#8e1728]/50 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {filteredPending.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center text-xs text-zinc-500 shadow-xs">
              {pendingCircles.length === 0
                ? "現在、承認待ちのサークル申請はありません"
                : "検索条件に一致する申請はありません"}
            </div>
          ) : (
            filteredPending.map((circle) => (
              <div
                key={circle.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <CircleAvatar
                    name={circle.name}
                    iconUrl={circle.iconUrl}
                    size="md"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        新規申請
                      </span>
                      <h3 className="text-base font-bold text-zinc-900">
                        {circle.name}
                      </h3>
                    </div>
                    {circle.description && (
                      <p className="text-xs text-zinc-600">
                        {circle.description}
                      </p>
                    )}
                    <p className="text-xs text-zinc-500">
                      申請者：{circle.leaderName}（{circle.leaderEmail}） /
                      目標：{circle.targetReviews}件
                      {circle.deadline ? ` / 締切：${circle.deadline}` : ""} /
                      申請日：{circle.createdAt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleReject(circle.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-bold text-zinc-600 hover:bg-zinc-50 disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    見送り
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleApprove(circle.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-2xs hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    承認して招待URL発行
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* タブ3：ユーザー権限管理 */}
      {tab === "users" && (
        <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-100 bg-zinc-50 text-zinc-500">
                <tr>
                  <th className="px-4 py-3 font-bold">名前</th>
                  <th className="px-4 py-3 font-bold">メールアドレス</th>
                  <th className="px-4 py-3 font-bold">権限</th>
                  <th className="px-4 py-3 text-right font-bold">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-semibold text-zinc-900">
                      {u.name}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">{u.email}</td>
                    <td className="px-4 py-3">
                      {u.role === "admin" ? (
                        <span className="rounded-full bg-[#fdf2f4] px-2.5 py-0.5 text-[11px] font-bold text-[#8e1728]">
                          管理者{u.isEnvFixed ? "（固定）" : ""}
                        </span>
                      ) : (
                        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600">
                          一般
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.id === currentAdminId || u.isEnvFixed ? (
                        <span className="text-[11px] text-zinc-400">
                          変更不可
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleToggleRole(u.id)}
                          className="cursor-pointer rounded-lg border border-zinc-200 px-3 py-1 text-[11px] font-bold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
                        >
                          {u.role === "admin" ? "管理者を解除" : "管理者にする"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* リマインド通知モーダル */}
      {notifyCircle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSendReminder}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2 border-b border-zinc-100 pb-3">
              <div>
                <p className="text-[11px] font-bold text-[#8e1728]">
                  SEND REMINDER
                </p>
                <h3 className="text-base font-bold text-zinc-900">
                  {notifyCircle.name} へ通知を送る
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setNotifyCircle(null)}
                className="cursor-pointer rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <p className="mb-1 block text-xs font-bold text-zinc-700">
                  送信対象（アプリ内通知）
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNotifyTarget("leader")}
                    className={`cursor-pointer rounded-xl border py-2 text-xs font-bold ${
                      notifyTarget === "leader"
                        ? "border-[#8e1728] bg-[#fdf2f4] text-[#8e1728]"
                        : "border-zinc-200 text-zinc-600"
                    }`}
                  >
                    代表者のみ
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotifyTarget("all")}
                    className={`cursor-pointer rounded-xl border py-2 text-xs font-bold ${
                      notifyTarget === "all"
                        ? "border-[#8e1728] bg-[#fdf2f4] text-[#8e1728]"
                        : "border-zinc-200 text-zinc-600"
                    }`}
                  >
                    メンバー全員（{notifyCircle.memberCount}名）
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="notify-title"
                  className="mb-1 block text-xs font-bold text-zinc-700"
                >
                  件名
                </label>
                <input
                  id="notify-title"
                  type="text"
                  required
                  value={notifyTitle}
                  onChange={(e) => setNotifyTitle(e.target.value)}
                  className="h-10 w-full rounded-xl border border-zinc-200 px-3 text-xs focus:border-[#8e1728]/50 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="notify-body"
                  className="mb-1 block text-xs font-bold text-zinc-700"
                >
                  メッセージ本文
                </label>
                <textarea
                  id="notify-body"
                  rows={4}
                  required
                  value={notifyBody}
                  onChange={(e) => setNotifyBody(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 p-3 text-xs leading-relaxed focus:border-[#8e1728]/50 focus:outline-none"
                />
              </div>

              {notifyCircle.webhookUrl && (
                <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-50/70 px-3 py-2 text-xs font-semibold text-indigo-800">
                  <input
                    type="checkbox"
                    checked={alsoDiscord}
                    onChange={(e) => setAlsoDiscord(e.target.checked)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  登録済みの Discord Webhook にも同時に送信する
                </label>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-zinc-100 pt-3">
              <button
                type="button"
                onClick={() => setNotifyCircle(null)}
                className="cursor-pointer rounded-xl border border-zinc-200 px-4 py-2 text-xs font-bold text-zinc-600"
              >
                キャンセル
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#8e1728] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#731220] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {isPending ? "送信中..." : "通知を送信"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}