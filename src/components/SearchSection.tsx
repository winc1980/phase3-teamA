"use client";

import { useState } from "react";

const DAYS = ["月", "火", "水", "木", "金"];
const PERIODS = [1, 2, 3, 4, 5];

export type SearchFilters = {
  keyword: string;
  faculty: string;
  minStar3: boolean;
  minHeart3: boolean;
  rakutan: boolean;
  interesting: boolean;
  selectedSlots: string[]; // 例: ["月-2", "水-3"]
};

type SearchSectionProps = {
  onSearch: (filters: SearchFilters) => void;
};

export default function SearchSection({ onSearch }: SearchSectionProps) {
  const [keyword, setKeyword] = useState("");
  const [faculty, setFaculty] = useState("すべて");
  const [minStar3, setMinStar3] = useState(false);
  const [minHeart3, setMinHeart3] = useState(false);
  const [rakutan, setRakutan] = useState(false);
  const [interesting, setInteresting] = useState(false);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);

  // 曜日・時限のチェック切り替え
  const toggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  // 検索実行
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      keyword,
      faculty,
      minStar3,
      minHeart3,
      rakutan,
      interesting,
      selectedSlots,
    });
  };

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* キーワード検索 */}
        <div>
          <label
            htmlFor="keyword-search"
            className="mb-1.5 block text-sm font-bold text-zinc-800"
          >
            キーワード検索
          </label>
          <input
            id="keyword-search"
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="授業名・先生の名前で検索..."
            className="w-full rounded-lg border border-zinc-300 px-3.5 py-2 text-sm focus:border-[#8e1728] focus:outline-none"
          />
        </div>

        {/* 学部・科目群 */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="department-select"
              className="mb-1 block text-xs font-bold text-zinc-700"
            >
              学部
            </label>
            <select
              id="department-select"
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-[#8e1728] focus:outline-none"
            >
              <option value="すべて">すべて</option>
              <option value="政治経済学部">政治経済学部</option>
              <option value="法学部">法学部</option>
              <option value="商学部">商学部</option>
              <option value="基幹理工学部">基幹理工学部</option>
              <option value="創造理工学部">創造理工学部</option>
              <option value="先進理工学部">先進理工学部</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="category-select"
              className="mb-1 block text-xs font-bold text-zinc-700"
            >
              科目群
            </label>
            <select
              id="category-select"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-[#8e1728] focus:outline-none"
            >
              <option>すべて</option>
              <option>基礎科目</option>
              <option>専門必修科目</option>
              <option>専門選択科目</option>
              <option>一般教養</option>
            </select>
          </div>
        </div>

        {/* チェックボックス絞り込み */}
        <div className="flex flex-wrap items-center gap-5 pt-1 text-sm font-medium text-zinc-700">
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={minStar3}
              onChange={(e) => setMinStar3(e.target.checked)}
              className="h-4 w-4 accent-[#8e1728]"
            />
            <span>☆3以上</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={minHeart3}
              onChange={(e) => setMinHeart3(e.target.checked)}
              className="h-4 w-4 accent-[#8e1728]"
            />
            <span>♡3以上</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={rakutan}
              onChange={(e) => setRakutan(e.target.checked)}
              className="h-4 w-4 accent-[#8e1728]"
            />
            <span>楽単（☆4以上）</span>
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={interesting}
              onChange={(e) => setInteresting(e.target.checked)}
              className="h-4 w-4 accent-[#8e1728]"
            />
            <span>面白い（♡4以上）</span>
          </label>
        </div>

        {/* 詳細検索 */}
        <details className="group border-t border-zinc-200 pt-3">
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-2 py-1.5 text-sm font-bold text-zinc-700 transition hover:bg-zinc-50 [&::-webkit-details-marker]:hidden">
            <span>詳細検索（授業コード・年度・曜日時限など）</span>
            <svg
              aria-hidden="true"
              className="h-5 w-5 text-zinc-500 transition-transform duration-200 group-open:rotate-180"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </summary>

          <div className="mt-4 space-y-5 px-1">
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* 曜日・時限 */}
              <div className="max-w-md rounded-lg border border-zinc-200 bg-white">
                <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 text-sm font-bold text-zinc-800">
                  <span>曜日・時限</span>
                  <button
                    type="button"
                    onClick={() => setSelectedSlots([])}
                    className="text-xs font-bold text-amber-700 hover:underline"
                  >
                    × 選択をリセット
                  </button>
                </div>

                <div className="flex justify-center p-4">
                  <table className="border-collapse text-center text-xs text-zinc-700">
                    <thead>
                      <tr>
                        <th className="p-1.5 font-normal" />
                        {DAYS.map((day) => (
                          <th
                            key={day}
                            className="px-2.5 py-1.5 font-medium text-zinc-700"
                          >
                            {day}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {PERIODS.map((period) => (
                        <tr key={period}>
                          <td className="py-1.5 pr-3 text-right font-medium text-zinc-700">
                            {period}限
                          </td>
                          {DAYS.map((day) => {
                            const slotKey = `${day}-${period}`;
                            return (
                              <td key={slotKey} className="p-1.5">
                                <input
                                  type="checkbox"
                                  checked={selectedSlots.includes(slotKey)}
                                  onChange={() => toggleSlot(slotKey)}
                                  aria-label={`${day}曜${period}限`}
                                  className="h-4 w-4 cursor-pointer rounded border-zinc-300 accent-[#8e1728]"
                                />
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* キャンパス */}
              <div>
                <label
                  htmlFor="campus-select"
                  className="mb-1.5 block text-xs font-bold text-zinc-700"
                >
                  キャンパス
                </label>
                <select
                  id="campus-select"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-[#8e1728] focus:outline-none"
                >
                  <option>すべて</option>
                  <option>早稲田キャンパス</option>
                  <option>戸山キャンパス</option>
                  <option>西早稲田キャンパス</option>
                  <option>所沢キャンパス</option>
                </select>
              </div>
            </div>
          </div>
        </details>

        {/* 検索ボタン */}
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#8e1728] py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#721220]"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z"
            />
          </svg>
          <span>この条件で検索</span>
        </button>
      </form>
    </section>
  );
}