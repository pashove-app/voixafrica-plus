"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import {
  House,
  LayoutGrid,
  Newspaper,
  Trophy,
  Tv,
} from "lucide-react";
import { useSyncExternalStore } from "react";
import { useMessages } from "@/components/locale-provider";

const subscribeNoop = () => () => {};

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/rubriques/actualites") {
    return pathname.startsWith("/rubriques") || pathname.startsWith("/articles");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function MobileBottomNav() {
  const pathname = usePathname() ?? "/";
  const messages = useMessages();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  if (!mounted) return null;

  const items = [
    { href: "/", label: messages.bottomNav.home, icon: House },
    {
      href: "/rubriques/actualites",
      label: messages.bottomNav.news,
      icon: Newspaper,
    },
    { href: "/tv", label: messages.bottomNav.tv, icon: Tv },
    { href: "/honors", label: messages.bottomNav.honors, icon: Trophy },
  ];

  return createPortal(
    <nav
      aria-label={messages.bottomNav.menu}
      className="fixed inset-x-0 bottom-0 z-[75] flex justify-center px-4 pb-[calc(env(safe-area-inset-bottom)+10px)] md:hidden"
    >
      <div className="flex w-full max-w-sm items-center justify-between gap-1 rounded-[1.4rem] border border-white/10 bg-[#0B0B0C]/95 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5 text-[10px] font-bold transition-all ${
                active
                  ? "flex-[1.5] bg-white/10 text-white"
                  : "flex-1 text-gray-500 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {active && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("va:open-menu"))}
          className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5 text-[11px] font-bold text-gray-500 transition-colors hover:text-white"
        >
          <LayoutGrid size={18} />
          <span className="whitespace-nowrap text-[9px]">
            {messages.bottomNav.menu}
          </span>
        </button>
      </div>
    </nav>,
    document.body,
  );
}
