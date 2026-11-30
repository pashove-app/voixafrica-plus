import Link from "next/link";
import Header from "@/components/header";
import Footer from "@/components/footer";
import ScrollProgress from "@/components/motion/scroll-progress";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

interface LegalPageProps {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export default function LegalPage({
  title,
  updated,
  intro,
  sections,
}: LegalPageProps) {
  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F2A007]">
          Informations légales
        </p>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight md:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-sm text-gray-500">
          Dernière mise à jour : {updated}
        </p>

        <p className="mt-8 text-gray-300">{intro}</p>

        <div className="mt-10 space-y-10">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-bold text-white">{section.heading}</h2>
              <div className="mt-3 space-y-3 text-gray-400">
                {section.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-14 border-t border-gray-800 pt-6">
          <a
            href="mailto:contact@voixafrica.plus"
            className="text-sm text-[#F2A007] hover:underline"
          >
            contact@voixafrica.plus
          </a>
          <Link
            href="/"
            className="ml-6 text-sm text-gray-500 transition-colors hover:text-white"
          >
            ← Retour à l&apos;accueil
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
