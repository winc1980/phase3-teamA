"use client";

import { CalendarClock, ChevronDown, Clock } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import {
  formatCountdown,
  getPhasesForTrack,
  REGISTRATION_ACADEMIC_YEAR,
  resolveRegistrationStatus,
  type StudentTrack,
} from "@/data/registration-schedule";

const TRACK_STORAGE_KEY = "waseda-student-track";
const TRACK_CHANGE_EVENT = "waseda-student-track-change";

function subscribeTrack(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(TRACK_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(TRACK_CHANGE_EVENT, onStoreChange);
  };
}

function getTrackSnapshot(): StudentTrack {
  const saved = window.localStorage.getItem(TRACK_STORAGE_KEY);
  return saved === "freshman" ? "freshman" : "current";
}

function getTrackServerSnapshot(): StudentTrack {
  return "current";
}

let cachedNowMs = 0;

function subscribeNow(onStoreChange: () => void) {
  const immediate = window.setTimeout(() => {
    cachedNowMs = Date.now();
    onStoreChange();
  }, 0);
  const timer = window.setInterval(() => {
    cachedNowMs = Date.now();
    onStoreChange();
  }, 30_000);
  return () => {
    window.clearTimeout(immediate);
    window.clearInterval(timer);
  };
}

function getNowSnapshot(): number {
  if (cachedNowMs === 0) {
    cachedNowMs = Date.now();
  }
  return cachedNowMs;
}

function getNowServerSnapshot(): null {
  return null;
}

export default function RegistrationCountdownBar() {
  const track = useSyncExternalStore(
    subscribeTrack,
    getTrackSnapshot,
    getTrackServerSnapshot,
  );
  const nowMs = useSyncExternalStore(
    subscribeNow,
    getNowSnapshot,
    getNowServerSnapshot,
  );
  const [open, setOpen] = useState(false);

  const changeTrack = (next: StudentTrack) => {
    window.localStorage.setItem(TRACK_STORAGE_KEY, next);
    window.dispatchEvent(new Event(TRACK_CHANGE_EVENT));
  };

  if (nowMs === null) {
    return (
      <div className="h-11 animate-pulse rounded-xl border border-zinc-200/80 bg-white" />
    );
  }

  const status = resolveRegistrationStatus(nowMs, track);
  const phases = getPhasesForTrack(track);
  const springPhases = phases.filter((p) => p.semester === "春学期");
  const fallPhases = phases.filter((p) => p.semester === "秋学期");

  return (
    <div
      className={`overflow-hidden rounded-xl border shadow-2xs transition-colors ${
        status.kind === "active"
          ? "border-[#8e1728]/35 bg-[#fdf2f4]/80"
          : "border-zinc-200/80 bg-white"
      }`}
    >
      {/* 常時表示するスリムバー */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs">
          {status.kind === "active" ? (
            <>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#8e1728] px-2 py-0.5 text-[10px] font-bold text-white sm:px-2.5 sm:text-[11px]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                登録期間中
              </span>
              <span className="font-bold text-zinc-900">
                {status.phase.semester} {status.phase.roundLabel}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-[#8e1728] tabular-nums">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                締切まで {formatCountdown(status.remainingMs)}
              </span>
              <span className="hidden text-[11px] text-zinc-500 md:inline">
                （{status.phase.displayRange}）
              </span>
            </>
          ) : status.kind === "upcoming" ? (
            <>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-700 sm:px-2.5 sm:text-[11px]">
                <CalendarClock className="h-3 w-3 text-[#8e1728]" />
                {status.phase.semester} {status.phase.roundLabel}
              </span>
              <span className="font-bold text-zinc-900 tabular-nums">
                開始まで{" "}
                <span className="text-[#8e1728]">
                  {formatCountdown(status.remainingMs)}
                </span>
              </span>
              <span className="hidden text-[11px] text-zinc-500 md:inline">
                （{status.phase.displayRange}）
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-600 sm:px-2.5 sm:text-[11px]">
                <CalendarClock className="h-3 w-3 text-zinc-500" />
                科目登録日程
              </span>
              <span className="text-zinc-600">
                {REGISTRATION_ACADEMIC_YEAR}年度の1〜3次登録期間は終了しました
              </span>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* 在学生 / 新入生 切替（PCのみ常時表示・スマホは日程表展開内へ） */}
          <div className="hidden rounded-lg border border-zinc-200/80 bg-zinc-50 p-0.5 text-[11px] sm:inline-flex">
            <button
              type="button"
              onClick={() => changeTrack("current")}
              className={`cursor-pointer rounded-md px-2 py-0.5 font-bold transition ${
                track === "current"
                  ? "bg-white text-zinc-900 shadow-2xs"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              在学生
            </button>
            <button
              type="button"
              onClick={() => changeTrack("freshman")}
              className={`cursor-pointer rounded-md px-2 py-0.5 font-bold transition ${
                track === "freshman"
                  ? "bg-white text-zinc-900 shadow-2xs"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              新入生
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200/80 bg-white px-2.5 py-1.5 text-[11px] font-bold text-zinc-600 transition hover:border-[#8e1728]/40 hover:text-[#8e1728] sm:py-1"
          >
            日程表
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* クリック時だけ展開される春・秋1〜3次一覧 */}
      {open && (
        <div className="border-t border-zinc-200/70 bg-white px-3.5 py-3.5 sm:px-4">
          {/* スマホ専用：在学生 / 新入生 切替 */}
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-zinc-100 pb-2.5 sm:hidden">
            <span className="text-[11px] font-bold text-zinc-500">
              表示する日程区分
            </span>
            <div className="inline-flex rounded-lg border border-zinc-200/80 bg-zinc-50 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => changeTrack("current")}
                className={`cursor-pointer rounded-md px-3 py-1 font-bold transition ${
                  track === "current"
                    ? "bg-white text-zinc-900 shadow-2xs"
                    : "text-zinc-500"
                }`}
              >
                在学生
              </button>
              <button
                type="button"
                onClick={() => changeTrack("freshman")}
                className={`cursor-pointer rounded-md px-3 py-1 font-bold transition ${
                  track === "freshman"
                    ? "bg-white text-zinc-900 shadow-2xs"
                    : "text-zinc-500"
                }`}
              >
                新入生
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(
              [
                { title: "春学期", items: springPhases },
                { title: "秋学期", items: fallPhases },
              ] as const
            ).map((group) => (
              <div key={group.title} className="space-y-2">
                <p className="text-[11px] font-bold text-zinc-500">
                  {REGISTRATION_ACADEMIC_YEAR}年度 {group.title}（
                  {track === "current" ? "在学生" : "新入生"}）
                </p>
                <ul className="space-y-1.5">
                  {group.items.map((p) => {
                    const start = Date.parse(p.startAt);
                    const end = Date.parse(p.endAt);
                    const isActive = nowMs >= start && nowMs <= end;
                    const isDone = nowMs > end;

                    return (
                      <li
                        key={p.id}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                          isActive
                            ? "border-[#8e1728]/40 bg-[#fdf2f4]/70"
                            : isDone
                              ? "border-zinc-100 bg-zinc-50/60 text-zinc-400"
                              : "border-zinc-200/70 bg-zinc-50/40 text-zinc-700"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-zinc-900">
                              {p.roundLabel}
                            </span>
                            {isActive && (
                              <span className="rounded-full bg-[#8e1728] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                期間中
                              </span>
                            )}
                            {!isActive && !isDone && (
                              <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 tabular-nums">
                                {formatCountdown(start - nowMs)}
                              </span>
                            )}
                            {isDone && (
                              <span className="text-[10px] font-semibold text-zinc-400">
                                終了
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] tabular-nums">
                            {p.displayRange}
                          </p>
                        </div>
                        <span className="shrink-0 text-[10px] text-zinc-400">
                          発表 {p.resultDate}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-zinc-400">
            ※GEC・全学オープン科目・教育学部等の基準日程です。学部ごとの詳細や最新時刻は必ず MyWaseda を確認してください。
          </p>
        </div>
      )}
    </div>
  );
}