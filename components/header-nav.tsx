"use client";

import Link from "next/link";
import { useMessages } from "@/components/locale-provider";

export default function HeaderNav() {
  const messages = useMessages();

  return (
    <nav className="hidden gap-6 text-sm font-medium text-gray-300 md:flex">
      {messages.headerNav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="whitespace-nowrap hover:text-white"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
