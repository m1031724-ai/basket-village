"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, MessageCircle, User, PenSquare } from "lucide-react";

const navItems = [
  { href: "/timeline", icon: Home, label: "タイムライン" },
  { href: "/search", icon: Search, label: "検索" },
  { href: "/dm", icon: MessageCircle, label: "ダイレクトメッセージ" },
  { href: "/profile/me", icon: User, label: "マイページ" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-60 border-r border-gray-200 p-4 sticky top-14 h-[calc(100vh-3.5rem)]">
      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                isActive
                  ? "bg-orange-50 text-orange-600 font-medium"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-4">
        <Link
          href="/post/new"
          className="flex items-center justify-center gap-2 w-full bg-orange-500 text-white rounded-lg py-2.5 font-medium hover:bg-orange-600 transition-colors"
        >
          <PenSquare className="w-4 h-4" />
          投稿する
        </Link>
      </div>
    </aside>
  );
}
