import Link from "next/link";
import RankingSection from "@/components/RankingSection";

export default function RankingsPage() {
  return (
    <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
            <Link href="/" className="text-sm font-bold text-zinc-700 hover:text-[#8e1728]">
                ← ホームに戻る
            </Link>
            <h1 className="text-lg font-bold text-zinc-900">📊 人気の授業ランキング</h1>
        </div>
        <RankingSection />
    </div>
  );
}