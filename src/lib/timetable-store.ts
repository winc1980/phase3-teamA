"use client";

import { useCallback, useSyncExternalStore } from "react";

export const TIMETABLE_DAYS = ["月", "火", "水", "木", "金", "土"] as const;
export const TIMETABLE_PERIODS = [1, 2, 3, 4, 5, 6] as const;
export const ONDEMAND_SLOT_KEY = "オンデマンド";

export type TimetableCourse = {
  id: number;
  name: string;
  teacher: string;
  faculty: string;
  day: string;
  period: number;
  semester?: string | null;
};

const STORAGE_KEY = "waseda-my-timetable-v1";
const SYNC_EVENT = "waseda-timetable-updated";
const EMPTY_ITEMS: TimetableCourse[] = [];

let cachedRaw: string | null = null;
let cachedItems: TimetableCourse[] = EMPTY_ITEMS;

function readStorage(): TimetableCourse[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_ITEMS;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY_ITEMS;
    return cachedItems;
  } catch {
    return EMPTY_ITEMS;
  }
}

function writeStorage(items: TimetableCourse[]) {
  const serialized = JSON.stringify(items);
  cachedRaw = serialized;
  cachedItems = items;
  window.localStorage.setItem(STORAGE_KEY, serialized);
  window.dispatchEvent(new Event(SYNC_EVENT));
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(SYNC_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(SYNC_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getServerSnapshot(): TimetableCourse[] {
  return EMPTY_ITEMS;
}

const subscribeHydrated = () => () => {};
const getHydratedClient = () => true;
const getHydratedServer = () => false;

/** 月〜土・1〜6限の通常コマに収まるか判定（それ以外はオンデマンド・その他枠へ） */
export function isGridSlot(day: string, period: number): boolean {
  return (
    TIMETABLE_DAYS.includes(day as (typeof TIMETABLE_DAYS)[number]) &&
    TIMETABLE_PERIODS.includes(period as (typeof TIMETABLE_PERIODS)[number])
  );
}

export function getSlotKey(day: string, period: number): string {
  return isGridSlot(day, period) ? `${day}-${period}` : ONDEMAND_SLOT_KEY;
}

/** 現在の時間割から「空いているコマ（月〜土・1〜6限）」のキー一覧を返す */
export function getEmptySlots(items: TimetableCourse[]): string[] {
  const occupied = new Set(
    items
      .filter((c) => isGridSlot(c.day, c.period))
      .map((c) => `${c.day}-${c.period}`),
  );
  const empty: string[] = [];
  for (const day of TIMETABLE_DAYS) {
    for (const period of TIMETABLE_PERIODS) {
      const key = `${day}-${period}`;
      if (!occupied.has(key)) empty.push(key);
    }
  }
  return empty;
}

export function useTimetable() {
  const items = useSyncExternalStore(subscribe, readStorage, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribeHydrated,
    getHydratedClient,
    getHydratedServer,
  );

  const addOrReplaceCourse = useCallback((course: TimetableCourse) => {
    const current = readStorage();
    if (current.some((c) => c.id === course.id)) {
      return { status: "already" as const };
    }

    // オンデマンド・時限なし・その他は時間被りがないため複数そのまま追加
    if (!isGridSlot(course.day, course.period)) {
      writeStorage([...current, course]);
      return { status: "added-ondemand" as const };
    }

    const conflict = current.find(
      (c) =>
        isGridSlot(c.day, c.period) &&
        c.day === course.day &&
        c.period === course.period,
    );
    const filtered = current.filter(
      (c) =>
        !(
          isGridSlot(c.day, c.period) &&
          c.day === course.day &&
          c.period === course.period
        ),
    );
    writeStorage([...filtered, course]);
    return conflict
      ? { status: "replaced" as const, replacedName: conflict.name }
      : { status: "added" as const };
  }, []);

  const removeCourse = useCallback((courseId: number) => {
    const current = readStorage();
    writeStorage(current.filter((c) => c.id !== courseId));
  }, []);

  const clearAll = useCallback(() => {
    writeStorage([]);
  }, []);

  const hasCourse = useCallback(
    (courseId: number) => items.some((c) => c.id === courseId),
    [items],
  );

  return {
    items,
    hydrated,
    addOrReplaceCourse,
    removeCourse,
    clearAll,
    hasCourse,
  };
}