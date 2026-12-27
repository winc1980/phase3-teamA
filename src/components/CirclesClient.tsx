"use client";

import {
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Link2,
  LogOut,
  MessageSquareShare,
  PlusCircle,
  Search,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  applyCircle,
  joinCircleById,
  leaveCircle,
  markNotificationRead,
  updateCircleSettings,
} from "@/app/actions/circles";
import { CircleAvatar, CircleIconPicker } from "@/components/CircleAvatar";
import type { CircleWithProgress } from "@/lib/circles";

export type UserNotificationItem = {
  id: number;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
};

type CirclesClientProps = {
  currentUserId: number;
  myCircles: CircleWithProgress[];
  searchableCircles: CircleWithProgress[];
  notifications: UserNotificationItem[];
};

export default function CirclesClient({
  currentUserId,
  myCircles,
  searchableCircles,
  notifications,
}: CirclesClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // 新規サークル申請フォーム
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [targetReviews, setTargetReviews] = useState("30");
  const [deadline, setDeadline] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [applyIconUrl, setApplyIconUrl] = useState("");

  // 代表者によるアイコン・Webhook・目標の編集
  const [editingCircleId, setEditingCircleId] = useState<number | null>(null);
  const [editTarget, setEditTarget] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [editWebhook, setEditWebhook] = useState("");
  const [editIconUrl, setEditIconUrl] = useState("");

  // 脱退の2段階確認
  const [confirmLeaveId, setConfirmLeaveId] = useState<number | null>(null);

  // サークル検索状態
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "approved" | "pending"
  >("all");
  const [onlyUnjoined, setOnlyUnjoined] = useState(false);

  const unreadNotifications = notifications.filter((n) => !n.isRead);
  const myCircleIds = new Set(myCircles.map((c) => c.id));

  const filteredDirectory = searchableCircles.filter((circle) => {
    if (onlyUnjoined && myCircleIds.has(circle.id)) return false;
    if (statusFilter !== "all" && circle.status !== statusFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      circle.name.toLowerCase().includes(q) ||
      circle.description.toLowerCase().includes(q) ||
      circle.leaderName.toLowerCase().includes(q)
    );
  });

  const getInviteUrl = (code: string) => {
    if (typeof window === "undefined") return `/join/${code}`;
    return `${window.location.origin}/join/${code}`;
  };

  const getLineInviteUrl = (code: string) => {
    const base = getInviteUrl(code);
    return `${base}?openExternalBrowser=1`;
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label}をコピーしました`);
    } catch {
      toast.error("コピーに失敗しました");
    }
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        await applyCircle({
          name,
          description,
          targetReviews: Number(targetReviews),
          deadline: deadline || undefined,
          webhookUrl: webhookUrl || undefined,
          iconUrl: applyIconUrl || null,
        });
        toast.success(
          "サークル申請を送信しました。管理者の承認をお待ちください。",
        );
        setName("");
        setDescription("");
        setTargetReviews("30");
        setDeadline("");
        setWebhookUrl("");
        setApplyIconUrl("");
        setShowApplyForm(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "申請に失敗しました");
      }
    });
  };

  const openEdit = (circle: CircleWithProgress) => {
    setEditingCircleId(circle.id);
    setEditTarget(String(circle.targetReviews));
    setEditDeadline(circle.deadline ?? "");
    setEditWebhook(circle.webhookUrl ?? "");
    setEditIconUrl(circle.iconUrl ?? "");
  };

  const handleSaveSettings = (circleId: number) => {
    startTransition(async () => {
      try {
        await updateCircleSettings(circleId, {
          targetReviews: Number(editTarget),
          deadline: editDeadline || null,
          webhookUrl: editWebhook || null,
          iconUrl: editIconUrl || null,
        });
        toast.success("サークル設定・アイコンを更新しました");
        setEditingCircleId(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "更新に失敗しました");
      }
    });
  };

  const handleJoinFromSearch = (circleId: number) => {
    startTransition(async () => {
      try {
        const res = await joinCircleById(circleId);
        toast.success(`「${res.circleName}」に参加しました！`);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "参加に失敗しました");
      }
    });
  };

  const handleLeave = (circleId: number) => {
    startTransition(async () => {
      try {
        const res = await leaveCircle(circleId);
        toast.success(`「${res.circleName}」から脱退しました`);
        setConfirmLeaveId(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "脱退に失敗しました");
      }
    });
  };

  const handleReadNotif = (id: number) => {
    startTransition(async () => {
      await markNotificationRead(id);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 未読お知らせ（管理者からのリマインド・承認通知） */}
      {unreadNotifications.length > 0 && (
        <section className="space-y-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
            <Bell className="h-4 w-4" />
            未読のお知らせ（{unreadNotifications.length}件）
          </div>
          <ul className="space-y-2">
            {unreadNotifications.map((n) => (
              <li
                key={n.id}
                className="flex flex-col gap-2.5 rounded-xl border border-amber-200/80 bg-white p-3.5 shadow-2xs sm:flex-row sm:items-start sm:justify-between sm:gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold text-zinc-900">{n.title}</p>
                    <span className="text-[10px] text-zinc-400">
                      {n.createdAt}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-600">
                    {n.body}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleReadNotif(n.id)}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 self-end rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[11px] font-bold text-zinc-600 transition hover:bg-zinc-100 sm:self-start sm:px-2.5 sm:py-1"
                >
                  <Check className="h-3 w-3" />
                  確認済み
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 1) 所属サークル一覧＋新規申請 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
          <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900">
            <Users className="h-4.5 w-4.5 text-[#8e1728]" />
            所属・申請中のサークル（{myCircles.length}）
          </h2>
          <button
            type="button"
            onClick={() => setShowApplyForm((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#8e1728] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220] active:scale-[0.98] sm:px-4"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            {showApplyForm ? "申請フォームを閉じる" : "新しくサークルを申請"}
          </button>
        </div>

        {/* 新規サークル申請フォーム */}
        {showApplyForm && (
          <form
            onSubmit={handleApply}
            className="space-y-4 rounded-2xl border border-[#8e1728]/25 bg-white p-4 shadow-xs sm:p-6"
          >
            <div>
              <p className="text-xs font-bold text-[#8e1728]">
                NEW CIRCLE APPLICATION
              </p>
              <h3 className="mt-0.5 text-base font-bold text-zinc-900">
                サークルチームの作成を申請する
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                管理者が承認すると専用の招待リンクが発行され、メンバーの口コミ数が自動集計されます。申請前に下の検索欄で既に登録されていないか確認してください。
              </p>
            </div>

            {/* アイコン設定 */}
            <CircleIconPicker
              id="apply-circle-icon"
              circleName={name}
              value={applyIconUrl}
              onChange={setApplyIconUrl}
            />

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="circle-name"
                  className="mb-1 block text-xs font-bold text-zinc-700"
                >
                  サークル・団体名 <span className="text-[#8e1728]">*</span>
                </label>
                <input
                  id="circle-name"
                  type="text"
                  required
                  maxLength={50}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例：WINC（早稲田情報技術研究会）"
                  className="h-11 w-full rounded-xl border border-zinc-200 px-3.5 text-base focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="circle-target"
                  className="mb-1 block text-xs font-bold text-zinc-700"
                >
                  目標レビュー数（件）
                </label>
                <input
                  id="circle-target"
                  type="number"
                  min={5}
                  max={1000}
                  required
                  value={targetReviews}
                  onChange={(e) => setTargetReviews(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-200 px-3.5 text-base tabular-nums focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="circle-deadline"
                  className="mb-1 block text-xs font-bold text-zinc-700"
                >
                  目標締切日（任意）
                </label>
                <input
                  id="circle-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-200 px-3.5 text-base focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="circle-desc"
                  className="mb-1 block text-xs font-bold text-zinc-700"
                >
                  活動内容・ひとこと（任意）
                </label>
                <input
                  id="circle-desc"
                  type="text"
                  maxLength={200}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="例：メンバー全員で春学期の口コミ50件を集めます！"
                  className="h-11 w-full rounded-xl border border-zinc-200 px-3.5 text-base focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="circle-webhook"
                  className="mb-1 block text-xs font-bold text-zinc-700"
                >
                  Discord Webhook URL（任意・リマインド通知をDiscordに飛ばしたい場合）
                </label>
                <input
                  id="circle-webhook"
                  type="url"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="https://discord.com/api/webhooks/..."
                  className="h-11 w-full rounded-xl border border-zinc-200 px-3.5 text-base focus:border-[#8e1728]/50 focus:ring-4 focus:ring-[#8e1728]/10 focus:outline-none sm:h-10 sm:text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowApplyForm(false)}
                className="h-10 flex-1 cursor-pointer rounded-xl border border-zinc-200 px-4 text-xs font-bold text-zinc-600 hover:bg-zinc-50 sm:h-9 sm:flex-none"
              >
                キャンセル
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="h-10 flex-[2] cursor-pointer rounded-xl bg-[#8e1728] px-5 text-xs font-bold text-white shadow-xs transition hover:bg-[#731220] disabled:opacity-50 sm:h-9 sm:flex-none"
              >
                {isPending ? "送信中..." : "この内容で申請する"}
              </button>
            </div>
          </form>
        )}

        {/* 所属サークルカード */}
        {myCircles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-5 py-10 text-center shadow-xs sm:px-6">
            <p className="text-sm font-bold text-zinc-800">
              まだ所属しているサークルはありません
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              下の「登録・申請中のサークルを探す」から自分のサークルに参加するか、「新しくサークルを申請」から作成できます。
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {myCircles.map((circle) => {
              const isLeader = circle.leaderUserId === currentUserId;
              const isEditing = editingCircleId === circle.id;
              const isConfirmingLeave = confirmLeaveId === circle.id;
              const inviteUrl = getInviteUrl(circle.inviteCode);
              const lineInviteUrl = getLineInviteUrl(circle.inviteCode);

              // 初めて参加するメンバー向け：LINEグループ貼付用の招待文
              const lineInviteText = [
                `【${circle.name}】早大単位ナビ サークル招待`,
                "",
                "早稲田の授業口コミ・楽単検索サイト「早大単位ナビ」で、サークルみんなの口コミを集めています！",
                `目標：${circle.targetReviews}件（現在 ${circle.reviewCount}件）${circle.deadline ? ` / 締切：${circle.deadline}` : ""}`,
                "",
                "▼参加方法（30秒で完了）",
                "1. 下のリンクを開く",
                "2. 早稲田メール（@waseda.jp 等）でログイン",
                "3. ログインするだけで自動でサークルに追加されます！",
                "",
                lineInviteUrl,
              ].join("\n");

              // 既存メンバーへの進捗共有・リマインド文
              const lineReminderText = [
                `【${circle.name}】早大単位ナビ 口コミ進捗共有`,
                `現在 ${circle.reviewCount} / ${circle.targetReviews} 件（達成率 ${circle.achievementRate}%）`,
                circle.remainingReviews > 0
                  ? `目標まであと ${circle.remainingReviews} 件です！`
                  : "目標達成しました！ありがとうございます！",
                circle.deadline ? `締切：${circle.deadline}` : "",
                "▼まだチーム未参加の方はこちらから自動参加できます",
                lineInviteUrl,
              ]
                .filter(Boolean)
                .join("\n");

              return (
                <article
                  key={circle.id}
                  className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs"
                >
                  <div className="border-b border-zinc-100 p-4 sm:p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3 sm:gap-3.5">
                        <CircleAvatar
                          name={circle.name}
                          iconUrl={circle.iconUrl}
                          size="md"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                            <h3 className="text-base font-bold text-zinc-900 sm:text-lg">
                              {circle.name}
                            </h3>
                            {circle.status === "approved" ? (
                              circle.isAchieved ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  目標達成
                                </span>
                              ) : (
                                <span className="rounded-full bg-[#fdf2f4] px-2.5 py-0.5 text-[11px] font-bold text-[#8e1728]">
                                  進行中（あと{circle.remainingReviews}件）
                                </span>
                              )
                            ) : circle.status === "pending" ? (
                              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                                管理者の承認待ち
                              </span>
                            ) : (
                              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-500">
                                見送り
                              </span>
                            )}
                            {isLeader && (
                              <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-white">
                                代表者
                              </span>
                            )}
                          </div>
                          {circle.description && (
                            <p className="text-xs text-zinc-500">
                              {circle.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-zinc-500">
                            <span className="inline-flex items-center gap-1">
                              <Users className="h-3.5 w-3.5 text-zinc-400" />
                              参加メンバー {circle.memberCount}人
                            </span>
                            {circle.deadline && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                                締切：{circle.deadline}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* 右上アクション：代表者は設定・アイコン編集／一般メンバーは脱退 */}
                      <div className="flex items-center justify-end gap-1.5 sm:justify-start">
                        {isLeader && (
                          <button
                            type="button"
                            onClick={() =>
                              isEditing
                                ? setEditingCircleId(null)
                                : openEdit(circle)
                            }
                            className="cursor-pointer rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-bold text-zinc-600 hover:bg-zinc-50"
                          >
                            {isEditing ? "閉じる" : "設定・アイコン編集"}
                          </button>
                        )}

                        {!isLeader &&
                          (isConfirmingLeave ? (
                            <>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => handleLeave(circle.id)}
                                className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
                              >
                                {isPending ? "処理中..." : "本当に脱退"}
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => setConfirmLeaveId(null)}
                                className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50"
                              >
                                やめる
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmLeaveId(circle.id)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <LogOut className="h-3.5 w-3.5" />
                              脱退
                            </button>
                          ))}
                      </div>
                    </div>

                    {/* プログレスバー */}
                    <div className="mt-4 space-y-2 sm:mt-5">
                      <div className="flex items-end justify-between text-xs">
                        <span className="font-bold text-zinc-700">
                          目標レビュー数進捗
                        </span>
                        <span className="font-bold text-zinc-900 tabular-nums">
                          <span className="text-lg text-[#8e1728]">
                            {circle.reviewCount}
                          </span>{" "}
                          / {circle.targetReviews} 件（{circle.achievementRate}
                          %）
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            circle.isAchieved
                              ? "bg-emerald-500"
                              : "bg-[#8e1728]"
                          }`}
                          style={{ width: `${circle.achievementRate}%` }}
                        />
                      </div>
                    </div>

                    {/* 招待リンク＆LINE貼付用コピー（スマホはLINE招待ボタンを横幅いっぱいに強調） */}
                    {circle.status === "approved" && (
                      <div className="mt-4 flex flex-col gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-2 text-xs">
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#fdf2f4] px-2 py-0.5 text-[10px] font-bold text-[#8e1728]">
                            <Link2 className="h-3 w-3" />
                            招待リンク
                          </span>
                          <span className="truncate font-mono text-xs font-semibold text-zinc-800">
                            /join/{circle.inviteCode}
                          </span>
                        </div>

                        {/* スマホは2段レイアウト（上にLINE招待全幅・下に2等分）／PCは横一列 */}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                          <button
                            type="button"
                            onClick={() =>
                              copyText(lineInviteText, "LINE招待メッセージ")
                            }
                            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#06C755] px-3 text-xs font-bold text-white shadow-2xs transition hover:bg-[#05b34c] active:scale-[0.99] sm:order-2 sm:h-auto sm:w-auto sm:py-1.5"
                          >
                            <MessageSquareShare className="h-3.5 w-3.5" />
                            LINE招待文をコピー
                          </button>

                          <div className="grid grid-cols-2 gap-2 sm:contents">
                            <button
                              type="button"
                              onClick={() => copyText(inviteUrl, "招待URL")}
                              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-bold text-zinc-700 transition hover:border-[#8e1728]/40 hover:text-[#8e1728] sm:order-1 sm:h-auto sm:py-1.5"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              URLコピー
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                copyText(
                                  lineReminderText,
                                  "LINE用リマインド文",
                                )
                              }
                              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#8e1728] px-3 text-xs font-bold text-white transition hover:bg-[#731220] sm:order-3 sm:h-auto sm:py-1.5"
                            >
                              <MessageSquareShare className="h-3.5 w-3.5" />
                              進捗共有文
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 代表者向け設定・アイコン編集フォーム */}
                    {isEditing && (
                      <div className="mt-4 space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 sm:p-4">
                        <CircleIconPicker
                          id={`edit-circle-icon-${circle.id}`}
                          circleName={circle.name}
                          value={editIconUrl}
                          onChange={setEditIconUrl}
                        />
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div>
                            <label
                              htmlFor={`circle-edit-target-${circle.id}`}
                              className="mb-1 block text-[11px] font-bold text-zinc-600"
                            >
                              目標レビュー数
                            </label>
                            <input
                              id={`circle-edit-target-${circle.id}`}
                              type="number"
                              min={5}
                              max={1000}
                              value={editTarget}
                              onChange={(e) => setEditTarget(e.target.value)}
                              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-base sm:h-9 sm:text-xs"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`circle-edit-deadline-${circle.id}`}
                              className="mb-1 block text-[11px] font-bold text-zinc-600"
                            >
                              締切日
                            </label>
                            <input
                              id={`circle-edit-deadline-${circle.id}`}
                              type="date"
                              value={editDeadline}
                              onChange={(e) => setEditDeadline(e.target.value)}
                              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-base sm:h-9 sm:text-xs"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`circle-edit-webhook-${circle.id}`}
                              className="mb-1 block text-[11px] font-bold text-zinc-600"
                            >
                              Discord Webhook URL
                            </label>
                            <input
                              id={`circle-edit-webhook-${circle.id}`}
                              type="url"
                              value={editWebhook}
                              onChange={(e) => setEditWebhook(e.target.value)}
                              placeholder="https://discord.com/api/webhooks/..."
                              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-base sm:h-9 sm:text-xs"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleSaveSettings(circle.id)}
                            className="h-10 w-full cursor-pointer rounded-lg bg-[#8e1728] px-4 text-xs font-bold text-white hover:bg-[#731220] disabled:opacity-50 sm:h-auto sm:w-auto sm:py-1.5"
                          >
                            {isPending ? "保存中..." : "設定を保存"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* メンバー別投稿数ランキング（順位バッジと役割バッジを明確に分離） */}
                  <div className="bg-zinc-50/40 px-4 py-3.5 sm:px-6 sm:py-4">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-zinc-700">
                        <Trophy className="h-3.5 w-3.5 text-amber-500" />
                        メンバー別 口コミ投稿数ランキング
                      </p>
                      <span className="text-[11px] text-zinc-400">
                        投稿数が多い順
                      </span>
                    </div>
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {circle.members.map((member, idx) => {
                        const isMemberLeader =
                          member.userId === circle.leaderUserId;
                        const rank = idx + 1;

                        return (
                          <li
                            key={member.userId}
                            className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/70 bg-white px-3 py-2 text-xs"
                          >
                            <span className="flex min-w-0 items-center gap-1.5">
                              {member.reviewCount > 0 && rank <= 3 ? (
                                <span
                                  className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                                    rank === 1
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-zinc-100 text-zinc-600"
                                  }`}
                                >
                                  {rank}位
                                </span>
                              ) : (
                                <span className="w-5 shrink-0 text-center text-[10px] font-semibold text-zinc-400 tabular-nums">
                                  {rank}
                                </span>
                              )}
                              <span className="truncate font-semibold text-zinc-800">
                                {member.name}
                              </span>
                              {isMemberLeader && (
                                <span className="shrink-0 rounded bg-zinc-900 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                  代表
                                </span>
                              )}
                            </span>
                            <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 font-bold text-zinc-700 tabular-nums">
                              {member.reviewCount}件
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 2) 登録・申請中のサークルを検索 */}
      <section className="space-y-4">
        <div className="px-1">
          <h2 className="flex items-center gap-2 text-base font-bold text-zinc-900">
            <Search className="h-4.5 w-4.5 text-[#8e1728]" />
            登録・申請中のサークルを探す（{searchableCircles.length}）
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            自分のサークルがすでに登録・申請されているか検索できます。承認済みサークルはその場から参加できます。
          </p>
        </div>

        {/* 検索バー＆ステータス・未参加フィルタ */}
        <div className="flex flex-col gap-2.5 rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-xs sm:flex-row sm:flex-wrap sm:items-center sm:p-4">
          <div className="relative w-full sm:min-w-52 sm:flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="サークル名・活動内容・代表者名で検索..."
              aria-label="サークルを検索"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pr-3.5 pl-10 text-base text-zinc-900 placeholder-zinc-400 focus:border-[#8e1728]/50 focus:bg-white focus:outline-none sm:h-10 sm:text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
            <button
              type="button"
              onClick={() => setOnlyUnjoined((prev) => !prev)}
              aria-pressed={onlyUnjoined}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                onlyUnjoined
                  ? "border-[#8e1728] bg-[#8e1728] text-white shadow-2xs"
                  : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              }`}
            >
              未参加のみ
            </button>

            <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-1">
              {(
                [
                  { key: "all", label: "すべて" },
                  { key: "approved", label: "承認済み" },
                  { key: "pending", label: "申請中" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setStatusFilter(opt.key)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-bold transition sm:px-3 ${
                    statusFilter === opt.key
                      ? "bg-[#8e1728] text-white shadow-2xs"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 検索結果一覧 */}
        {filteredDirectory.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/80 bg-white px-6 py-10 text-center text-xs text-zinc-500 shadow-xs">
            条件に一致するサークルが見つかりませんでした
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredDirectory.map((circle) => {
              const joined = myCircleIds.has(circle.id);

              return (
                <li
                  key={circle.id}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-xs transition ${
                    joined
                      ? "border-zinc-200/60 bg-zinc-50/70 opacity-75 hover:opacity-100"
                      : "border-zinc-200/80 bg-white"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <CircleAvatar
                      name={circle.name}
                      iconUrl={circle.iconUrl}
                      size="md"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="truncate text-sm font-bold text-zinc-900">
                          {circle.name}
                        </h3>
                        {circle.status === "approved" ? (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            承認済み
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                            申請中
                          </span>
                        )}
                      </div>
                      {circle.description && (
                        <p className="line-clamp-2 text-xs text-zinc-500">
                          {circle.description}
                        </p>
                      )}
                      <p className="text-[11px] text-zinc-400">
                        代表：{circle.leaderName} / メンバー {circle.memberCount}
                        人
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5">
                    <span className="text-[11px] font-bold text-zinc-600 tabular-nums">
                      進捗：{circle.reviewCount} / {circle.targetReviews}件（
                      {circle.achievementRate}%）
                    </span>

                    {joined ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-200/70 px-3 py-1 text-[11px] font-bold text-zinc-600">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        参加済み
                      </span>
                    ) : circle.status === "approved" ? (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleJoinFromSearch(circle.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#8e1728] px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#731220] disabled:opacity-50"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        参加する
                      </button>
                    ) : (
                      <span className="text-[11px] font-semibold text-amber-700">
                        承認待ち
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}