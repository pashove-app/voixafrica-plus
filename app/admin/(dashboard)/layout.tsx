import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { connection } from "next/server";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Newspaper,
  Settings,
  Inbox,
  Users,
  Trophy,
  Award,
  CalendarDays,
  Globe,
  Megaphone,
  Home,
  Bot,
  Image as ImageIcon,
  Star,
  Link2,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import Logo from "@/components/logo";

// Console d'administration : rendu à la requête (session + données fraîches).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const instant = false;

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/articles", label: "Articles", icon: Newspaper },
  { href: "/admin/accueil", label: "Page d'accueil", icon: Home },
  { href: "/admin/une", label: "À la une", icon: Star },
  { href: "/admin/images", label: "Images des pages", icon: ImageIcon },
  { href: "/admin/lien", label: "Page /link", icon: Link2 },
  { href: "/admin/comments", label: "Commentaires", icon: MessageSquare },
  { href: "/admin/settings", label: "Réglages", icon: Settings },
  { href: "/admin/propositions", label: "Propositions", icon: Inbox },
  { href: "/admin/utilisateurs", label: "Utilisateurs", icon: Users },
  { href: "/admin/hall-of-fame", label: "Hall of Fame", icon: Trophy },
  { href: "/admin/honors", label: "Honors", icon: Award },
  { href: "/admin/evenements", label: "Événements", icon: CalendarDays },
  { href: "/admin/pays", label: "Pays", icon: Globe },
  { href: "/admin/publicites", label: "Régie pub", icon: Megaphone },
  { href: "/admin/verification", label: "Vérification IA", icon: Bot },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  const user = await getSessionUser();
  if (!user) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <div className="mx-auto flex max-w-7xl flex-col md:flex-row">
        <aside className="border-b border-gray-800 p-6 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
          <Link href="/admin" aria-label="VoixAfrica+ — administration">
            <Logo size={28} />
          </Link>

          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F2A007]">
            Espace rédaction
          </p>

          <nav className="mt-8 flex gap-2 overflow-x-auto md:flex-col">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-[#1A1A1A] hover:text-white"
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-10 hidden border-t border-gray-800 pt-6 md:block">
            <Link
              href="/"
              className="flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-white"
            >
              <ExternalLink size={16} />
              Voir le site
            </Link>

            <p className="mt-6 truncate text-xs text-gray-500">{user.email}</p>
            <form action="/api/admin/logout" method="post" className="mt-2">
              <button
                type="submit"
                className="flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-[#E84818]"
              >
                <LogOut size={16} />
                Se déconnecter
              </button>
            </form>
          </div>
        </aside>

        <main className="flex-1 p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}
