import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/logo";

export const metadata: Metadata = {
  title: "Hors ligne",
  description: "Vous êtes momentanément hors ligne.",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0B0C] px-6 text-center text-white">
      <Logo size={48} />
      <p className="mt-10 text-xs font-bold uppercase tracking-[0.3em] text-[#F2A007]">
        Mode hors ligne
      </p>
      <h1 className="mt-4 max-w-xl text-3xl font-extrabold tracking-tight md:text-4xl">
        Pas de connexion. Votre lecture continue.
      </h1>
      <p className="mt-4 max-w-md text-sm text-gray-400">
        Les dix derniers articles que vous avez ouverts restent disponibles
        hors ligne. Reconnectez-vous pour retrouver tout le site.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white hover:bg-[#C93B12]"
        >
          Réessayer l&apos;accueil
        </Link>
        <Link
          href="/rubriques/actualites"
          className="rounded-full border border-gray-700 px-6 py-3 text-sm font-medium text-gray-300 hover:text-white"
        >
          Actualités
        </Link>
      </div>
    </div>
  );
}
