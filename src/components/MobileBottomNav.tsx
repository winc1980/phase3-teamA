"use client";

import { Search, Trophy, User, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function MobileBottomNav({
  unreadCount = 0,
  isLoggedIn = false,
}: {
  unreadCount?: number;
  isLoggedIn?: boolean;
}) {
  const pathname = usePathname();

  const items = [
    {
      href: "/",
      label: "探す",
      icon: Search,
      active: pathname === "/" || pathname.startsWith("/class-detail"),
    },
    {
      href: "/rankings",
      label: "ランキング",
      icon: Trophy,
      active: pathname.startsWith("/rankings"),
    },
    {
      href: "/circles",
      label: "サークル",
      icon: Users,
      active: pathname.startsWith("/circles") || pathname.startsWith("/join"),
      badge: unreadCount,
    },
    {
      href: isLoggedIn ? "/mypage" : "/login",
      label: isLoggedIn ? "マイページ" : "ログイン",
      icon: User,
      active:
        pathname.startsWith("/mypage") ||
        pathname.startsWith("/login") ||
        pathname.startsWith("/register"),
    },
  ];

  return (
    <nav
      aria-label="モバイルナビゲーション"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
    >
      <ul className="grid h-15 grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.href} className="flex">
              <Link
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
                  item.active
                    ? "text-[#8e1728]"
                    : "text-zinc-500 active:text-zinc-900"
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#8e1728] px-1 text-[9px] font-bold text-white tabular-nums">
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  ) : null}
                </span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}