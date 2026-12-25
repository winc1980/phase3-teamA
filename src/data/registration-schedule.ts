export type StudentTrack = "current" | "freshman";

export type RegistrationPhase = {
  id: string;
  semester: "春学期" | "秋学期";
  roundLabel: "1次登録" | "2次登録" | "3次登録";
  /** 春1次のみ在学生と新入生で日程が異なる */
  tracks: StudentTrack[];
  startAt: string; // ISO8601 (JST)
  endAt: string; // ISO8601 (JST)
  resultDate: string;
  displayRange: string;
};

export const REGISTRATION_ACADEMIC_YEAR = 2026;

export const REGISTRATION_PHASES: RegistrationPhase[] = [
  // --- 春学期 ---
  {
    id: "spring-1-current",
    semester: "春学期",
    roundLabel: "1次登録",
    tracks: ["current"],
    startAt: "2026-03-17T09:00:00+09:00",
    endAt: "2026-03-19T16:00:00+09:00",
    resultDate: "4/7(火)",
    displayRange: "3/17(火) 9:00 〜 3/19(木) 16:00",
  },
  {
    id: "spring-1-freshman",
    semester: "春学期",
    roundLabel: "1次登録",
    tracks: ["freshman"],
    startAt: "2026-03-31T09:00:00+09:00",
    endAt: "2026-04-02T16:00:00+09:00",
    resultDate: "4/7(火)",
    displayRange: "3/31(火) 9:00 〜 4/2(木) 16:00",
  },
  {
    id: "spring-2",
    semester: "春学期",
    roundLabel: "2次登録",
    tracks: ["current", "freshman"],
    startAt: "2026-04-07T09:00:00+09:00",
    endAt: "2026-04-08T16:00:00+09:00",
    resultDate: "4/11(土)",
    displayRange: "4/7(火) 9:00 〜 4/8(水) 16:00",
  },
  {
    id: "spring-3",
    semester: "春学期",
    roundLabel: "3次登録",
    tracks: ["current", "freshman"],
    startAt: "2026-04-17T09:00:00+09:00",
    endAt: "2026-04-18T16:00:00+09:00",
    resultDate: "4/22(水)",
    displayRange: "4/17(金) 9:00 〜 4/18(土) 16:00",
  },

  // --- 秋学期 ---
  {
    id: "fall-1",
    semester: "秋学期",
    roundLabel: "1次登録",
    tracks: ["current", "freshman"],
    startAt: "2026-09-14T09:00:00+09:00",
    endAt: "2026-09-16T16:00:00+09:00",
    resultDate: "9/24(木)",
    displayRange: "9/14(月) 9:00 〜 9/16(水) 16:00",
  },
  {
    id: "fall-2",
    semester: "秋学期",
    roundLabel: "2次登録",
    tracks: ["current", "freshman"],
    startAt: "2026-09-24T09:00:00+09:00",
    endAt: "2026-09-25T16:00:00+09:00",
    resultDate: "9/30(水)",
    displayRange: "9/24(木) 9:00 〜 9/25(金) 16:00",
  },
  {
    id: "fall-3",
    semester: "秋学期",
    roundLabel: "3次登録",
    tracks: ["current", "freshman"],
    startAt: "2026-10-07T09:00:00+09:00",
    endAt: "2026-10-08T16:00:00+09:00",
    resultDate: "10/13(火)",
    displayRange: "10/7(水) 9:00 〜 10/8(木) 16:00",
  },
];

export type PhaseStatusResult =
  | { kind: "active"; phase: RegistrationPhase; remainingMs: number }
  | { kind: "upcoming"; phase: RegistrationPhase; remainingMs: number }
  | { kind: "finished" };

export function getPhasesForTrack(track: StudentTrack): RegistrationPhase[] {
  return REGISTRATION_PHASES.filter((p) => p.tracks.includes(track));
}

export function resolveRegistrationStatus(
  nowMs: number,
  track: StudentTrack,
): PhaseStatusResult {
  const list = getPhasesForTrack(track);

  for (const phase of list) {
    const start = Date.parse(phase.startAt);
    const end = Date.parse(phase.endAt);
    if (nowMs >= start && nowMs <= end) {
      return { kind: "active", phase, remainingMs: end - nowMs };
    }
  }

  for (const phase of list) {
    const start = Date.parse(phase.startAt);
    if (nowMs < start) {
      return { kind: "upcoming", phase, remainingMs: start - nowMs };
    }
  }

  return { kind: "finished" };
}

export function formatCountdown(ms: number): string {
  const safeMs = Math.max(0, ms);
  const totalMinutes = Math.floor(safeMs / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `あと${days}日 ${hours}時間`;
  if (hours > 0) return `あと${hours}時間 ${minutes}分`;
  return `あと${Math.max(1, minutes)}分`;
}