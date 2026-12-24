"use client";

import { ImagePlus, Trash2, Users } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";

type CircleAvatarProps = {
  name: string;
  iconUrl?: string | null;
  size?: "sm" | "md" | "lg";
};

const SIZE_MAP = {
  sm: { box: "h-8 w-8 rounded-lg text-xs", px: 32 },
  md: { box: "h-11 w-11 rounded-xl text-sm", px: 44 },
  lg: { box: "h-16 w-16 rounded-2xl text-xl", px: 64 },
} as const;

export function CircleAvatar({
  name,
  iconUrl,
  size = "md",
}: CircleAvatarProps) {
  const { box, px } = SIZE_MAP[size];
  const initial = name.trim().slice(0, 1).toUpperCase();

  if (iconUrl) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden border border-zinc-200/80 bg-white ${box}`}
      >
        <Image
          src={iconUrl}
          alt={`${name}のアイコン`}
          width={px}
          height={px}
          unoptimized
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-[#8e1728]/15 bg-[#fdf2f4] font-bold text-[#8e1728] ${box}`}
    >
      {initial || <Users className="h-4 w-4" />}
    </div>
  );
}

/** 選択された画像を160x160の正方形に中央クロップ＆軽量圧縮してData URL化 */
async function resizeImageToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("画像の読み込みに失敗しました"));
      el.src = objectUrl;
    });

    const targetSize = 160;
    const canvas = document.createElement("canvas");
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("画像の処理に失敗しました");

    // 中央正方形クロップ
    const minSide = Math.min(img.width, img.height);
    const sx = (img.width - minSide) / 2;
    const sy = (img.height - minSide) / 2;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetSize, targetSize);
    ctx.drawImage(
      img,
      sx,
      sy,
      minSide,
      minSide,
      0,
      0,
      targetSize,
      targetSize,
    );

    const webp = canvas.toDataURL("image/webp", 0.82);
    if (webp.startsWith("data:image/webp")) {
      return webp;
    }
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

type CircleIconPickerProps = {
  id: string;
  circleName: string;
  value: string;
  onChange: (nextUrl: string) => void;
};

export function CircleIconPicker({
  id,
  circleName,
  value,
  onChange,
}: CircleIconPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("PNG / JPG / WebP などの画像ファイルを選択してください");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("画像サイズは5MB以下にしてください");
      return;
    }

    setProcessing(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      onChange(dataUrl);
      toast.success("アイコン画像を設定しました（保存で確定します）");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "画像の変換に失敗しました",
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50/60 p-3">
      <CircleAvatar name={circleName || "C"} iconUrl={value || null} size="md" />

      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-xs font-bold text-zinc-800">
          サークルアイコン（任意）
        </p>
        <p className="text-[11px] text-zinc-500">
          正方形に自動トリミングされます（PNG / JPG / WebP）
        </p>
      </div>

      <div className="flex items-center gap-1.5">
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={processing}
          onClick={() => inputRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold text-zinc-700 transition hover:border-[#8e1728]/40 hover:text-[#8e1728] disabled:opacity-50"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          {processing ? "処理中..." : value ? "画像を変更" : "画像を選ぶ"}
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            削除
          </button>
        )}
      </div>
    </div>
  );
}