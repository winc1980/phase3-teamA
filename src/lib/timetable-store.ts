"use client";

import { useCallback, useEffect, useState } from "react";

export const TIMETABLE_DAYS = ["月", "火", "水", "木", "金"] as const;
export const TIMETABLE_PERIODS = [1, 2, 3, 4, 5] as const;

export type TimetableCourse = {
  id: number;
  name: string;
  teacher: string;
  faculty: string;
  day: string; // "月" | "火" | "水" | "木" | "金"
  period: number; // 1..5
  semester?: string | null;
};

const STORAGE_KEY = "waseda-my-timetable-v1";
const SYNC_EVENT = "waseda-timetable-updated";

function readStorage(): TimetableCourse[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorage(items: TimetableCourse[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(SYNC_EVENT));
}

export function getSlotKey(day: string, period: number): string {
  return `${day}-${period}`;
}

/** 現在の時間割から「空いているコマ（月〜金・1〜5限）」のキー一覧を返す */
export function getEmptySlots(items: TimetableCourse[]): string[] {
  const occupied = new Set(items.map((c) => getSlotKey(c.day, c.period)));
  const empty: string[] = [];
  for (const day of TIMETABLE_DAYS) {
    for (const period of TIMETABLE_PERIODS) {
      const key = getSlotKey(day, period);
      if (!occupied.has(key)) empty.push(key);
    }
  }
  return empty;
}

export function useTimetable() {
  const [items, setItems] = useState<TimetableCourse[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      setItems(readStorage());
      setHydrated(true);
    };
    sync();
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const addOrReplaceCourse = useCallback((course: TimetableCourse) => {
    const current = readStorage();
    if (current.some((c) => c.id === course.id)) {
      return { status: "already" as const };
    }
    const conflict = current.find(
      (c) => c.day === course.day && c.period === course.period,
    );
    const filtered = current.filter(
      (c) => !(c.day === course.day && c.period === course.period),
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