"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Logo from "@/components/logo";
import { useMessages } from "@/components/locale-provider";

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const messages = useMessages();
  const LINKS = messages.mobileNav;

  // Le header a un `backdrop-blur` : un enfant `fixed` y serait piégé.
  // On verrouille aussi le défilement de la page derrière le panneau.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Ouvrir le menu"
        onClick={() => setOpen(true)}
        className="text-white md:hidden"
      >
        <Menu size={24} />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#0B0B0C]/98 p-6 backdrop-blur md:hidden">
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

          <nav className="mt-8 flex flex-col">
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
        )}
    </>
  );
}
