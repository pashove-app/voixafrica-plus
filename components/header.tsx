import Link from "next/link";
import { Search } from "lucide-react";
import Logo from "@/components/logo";
import MobileNav from "@/components/mobile-nav";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import HeaderNav from "@/components/header-nav";
import LocaleSwitch from "@/components/locale-switch";
import LiveBanner from "@/components/live-banner";
import { Suspense } from "react";

export default function Header() {
  return (
    <header className="sticky top-0 w-full z-50 bg-[#0B0B0C]/90 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
        <Link href="/" aria-label="VoixAfrica+ — accueil" className="flex items-center">
          <Logo size={30} />
        </Link>
        <HeaderNav />
        <div className="hidden items-center gap-4 md:flex">
          <Link href="/recherche" aria-label="Rechercher" className="text-gray-300 hover:text-white"><Search size={20} /></Link>
          <LocaleSwitch />
        </div>
      </div>

      <Suspense fallback={null}>
        <LiveBanner />
      </Suspense>

      {/* Drawer mobile + barre de navigation basse (portails hors header). */}
      <MobileNav />
      <MobileBottomNav />
    </header>
  );
}