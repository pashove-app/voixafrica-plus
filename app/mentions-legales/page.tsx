import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales de la plateforme VoixAfrica+.",
  alternates: { canonical: "/mentions-legales" },
};

export default function LegalNoticePage() {
  return (
    <LegalPage
      title="Mentions légales"
      updated="29 novembre 2026"
      intro="VoixAfrica+ est un média panafricain indépendant. Les présentes mentions précisent l'identité de l'éditeur et les conditions d'utilisation du site."
      sections={[
        {
          heading: "Éditeur du site",
          paragraphs: [
            "VoixAfrica+ — média numérique panafricain.",
            "Siège : Bamako, Mali.",
            "Contact : contact@voixafrica.plus",
          ],
        },
        {
          heading: "Directeur de la publication",
          paragraphs: [
            "Le directeur de la publication est le responsable éditorial de VoixAfrica+.",
          ],
        },
        {
          heading: "Hébergement",
          paragraphs: [
            "Le site est hébergé par Vercel Inc. La base de données et le stockage des médias sont assurés par Supabase.",
          ],
        },
        {
          heading: "Propriété intellectuelle",
          paragraphs: [
            "L'ensemble des contenus (textes, photographies, vidéos, logos) est protégé par le droit d'auteur. Toute reproduction sans autorisation écrite est interdite.",
            "Les marques et logos tiers cités appartiennent à leurs propriétaires respectifs.",
          ],
        },
        {
          heading: "Responsabilité",
          paragraphs: [
            "VoixAfrica+ s'efforce d'assurer l'exactitude des informations publiées, sans garantir l'absence d'erreur. Les liens externes n'engagent pas la responsabilité de l'éditeur.",
          ],
        },
      ]}
    />
  );
}
