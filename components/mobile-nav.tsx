"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Logo from "@/components/logo";
import LocaleSwitch from "@/components/locale-switch";
import { useMessages } from "@/components/locale-provider";

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const messages = useMessages();
  const LINKS = messages.mobileNav;

  // Le drawer est piloté par la barre de navigation basse.
  useEffect(() => {
    const openMenu = () => setOpen(true);
    window.addEventListener("va:open-menu", openMenu);
    return () => window.removeEventListener("va:open-menu", openMenu);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={messages.bottomNav.menu}
      className="fixed inset-0 z-[80] overflow-y-auto bg-[#0B0B0C]/98 p-6 backdrop-blur md:hidden"
    >
      <div className="flex items-center justify-between">
        <Logo size={30} />
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setOpen(false)}
          className="text-gray-400 hover:text-white"
        >
          <X size={26} />
        </button>
      </div>

      <div className="mt-6 flex items-center justify-between border-b border-gray-800 pb-5">
        <Link
          href="/recherche"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2 text-sm text-gray-300"
        >
          <Search size={17} />
          {messages.bottomNav.search}
        </Link>
        <LocaleSwitch />
      </div>

      <nav className="mt-4 flex flex-col">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className="border-b border-gray-800 py-3 text-lg font-medium text-gray-200 hover:text-white"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => {
          setOpen(false);
          window.dispatchEvent(new Event("va:open-install-guide"));
        }}
        className="mt-6 w-full rounded-2xl bg-[#E84818] px-5 py-3.5 text-sm font-bold text-white"
      >
        {messages.bottomNav.install}
      </button>

      <div className="mt-8 flex gap-6 text-sm text-gray-500">
        <Link href="/a-propos" onClick={() => setOpen(false)}>
          {messages.mobileFooter.about}
        </Link>
        <Link href="/contact" onClick={() => setOpen(false)}>
          {messages.mobileFooter.contact}
        </Link>
        <Link href="/proposer-un-sujet" onClick={() => setOpen(false)}>
          {messages.mobileFooter.propose}
        </Link>
      </div>
    </div>,
    document.body,
  );
}
