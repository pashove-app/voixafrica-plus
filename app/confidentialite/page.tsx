import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Comment VoixAfrica+ collecte et protège vos données personnelles.",
  alternates: { canonical: "/confidentialite" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Politique de confidentialité"
      updated="29 novembre 2026"
      intro="VoixAfrica+ respecte votre vie privée. Cette politique décrit les données collectées, leur finalité et vos droits."
      sections={[
        {
          heading: "Données collectées",
          paragraphs: [
            "Commentaires : nom affiché, email facultatif (jamais publié), contenu du message.",
            "Newsletter : adresse email.",
            "Propositions de sujets et Honors : nom, pays, email facultatif, contenu de la proposition.",
            "Mesure d'audience : nombre de vues par article, sans identification personnelle.",
          ],
        },
        {
          heading: "Finalités",
          paragraphs: [
            "Les données servent uniquement à publier et modérer les contenus, à envoyer la newsletter si vous y consentez, et à traiter vos propositions.",
          ],
        },
        {
          heading: "Conservation",
          paragraphs: [
            "Les commentaires et propositions sont conservés le temps nécessaire à leur traitement éditorial. Les inscriptions à la newsletter sont conservées jusqu'à désinscription.",
          ],
        },
        {
          heading: "Vos droits",
          paragraphs: [
            "Vous pouvez demander l'accès, la rectification ou la suppression de vos données en écrivant à contact@voixafrica.plus.",
          ],
        },
        {
          heading: "Assistant de vérification (IA)",
          paragraphs: [
            "Lorsque vous utilisez l'assistant Vérif, votre question est transmise à un prestataire d'intelligence artificielle (Anthropic) pour analyse et recherche de sources publiques. N'y saisissez pas de données personnelles, confidentielles ou sensibles.",
            "Les recherches portent sur des pages web publiques ; les liens consultés sont affichés avec la réponse. Les messages envoyés via WhatsApp sont traités par WhatsApp/Meta selon ses propres conditions.",
            "Les questions ne sont pas conservées dans notre base pour profilage publicitaire. La limitation anti-abus mémorise temporairement une empreinte technique (adresse IP) pendant une minute.",
          ],
        },
        {
          heading: "Cookies",
          paragraphs: [
            "Le site utilise un stockage local pour éviter de répéter les votes et l'affichage des bannières. Aucun cookie publicitaire tiers n'est déposé.",
          ],
        },
      ]}
    />
  );
}
