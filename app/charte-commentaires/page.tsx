import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Charte des commentaires",
  description: "Les règles de la communauté VoixAfrica+.",
  alternates: { canonical: "/charte-commentaires" },
};

export default function CommentCharterPage() {
  return (
    <LegalPage
      title="Charte des commentaires"
      updated="29 novembre 2026"
      intro="VoixAfrica+ est un espace de débat exigeant. Cette charte garantit des échanges respectueux et constructifs."
      sections={[
        {
          heading: "Ce qui est encouragé",
          paragraphs: [
            "Les arguments documentés, les nuances, les témoignages et les questions sincères.",
            "La critique des idées, jamais des personnes.",
          ],
        },
        {
          heading: "Ce qui est interdit",
          paragraphs: [
            "Propos haineux, racistes, sexistes, homophobes ou discriminatoires.",
            "Insultes, harcèlement, menaces et divulgation d'informations personnelles.",
            "Spam, publicité déguisée et liens suspects.",
          ],
        },
        {
          heading: "Modération",
          paragraphs: [
            "Chaque commentaire est relu avant publication. La rédaction peut refuser un message sans justification détaillée.",
            "Les décisions de modération sont souveraines et sans appel.",
          ],
        },
        {
          heading: "Signalement",
          paragraphs: [
            "Pour signaler un contenu problématique : contact@voixafrica.plus.",
          ],
        },
      ]}
    />
  );
}
