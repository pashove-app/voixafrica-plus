import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation",
  description: "Conditions d'utilisation de la plateforme VoixAfrica+.",
  alternates: { canonical: "/cgu" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Conditions générales d'utilisation"
      updated="29 novembre 2026"
      intro="L'utilisation du site VoixAfrica+ implique l'acceptation des présentes conditions."
      sections={[
        {
          heading: "Accès au service",
          paragraphs: [
            "Le site est accessible gratuitement, sous réserve de maintenance ou d'incidents techniques.",
          ],
        },
        {
          heading: "Contenus",
          paragraphs: [
            "Les articles sont publiés à titre informatif. Ils ne constituent pas un conseil professionnel.",
            "VoixAfrica+ peut modifier ou retirer un contenu à tout moment.",
          ],
        },
        {
          heading: "Contributions des utilisateurs",
          paragraphs: [
            "Les commentaires et propositions doivent respecter la charte des commentaires. L'éditeur peut refuser ou supprimer toute contribution non conforme.",
          ],
        },
        {
          heading: "Responsabilité",
          paragraphs: [
            "L'éditeur ne peut être tenu responsable des dommages indirects liés à l'utilisation du site ou des sites externes vers lesquels il renvoie.",
          ],
        },
        {
          heading: "Droit applicable",
          paragraphs: [
            "Les présentes conditions sont régies par le droit malien. Tout litige relève des juridictions compétentes de Bamako.",
          ],
        },
      ]}
    />
  );
}
