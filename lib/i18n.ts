/**
 * Fondations bilingues FR/EN — module pur, importable côté serveur et client.
 * Le choix de langue est persisté dans le cookie NEXT_LOCALE et appliqué par
 * `getLocale()` (voir lib/locale.server.ts).
 */

export type Locale = "fr" | "en";

export const LOCALE_COOKIE = "NEXT_LOCALE";
export const LOCALES: Locale[] = ["fr", "en"];

export function normalizeLocale(value: string | undefined | null): Locale {
  return value === "en" ? "en" : "fr";
}

export function otherLocale(locale: Locale): Locale {
  return locale === "fr" ? "en" : "fr";
}

const fr = {
  language: { label: "Langue", fr: "FR", en: "EN" },
  headerNav: [
    { label: "Actualités", href: "/rubriques/actualites" },
    { label: "Société", href: "/rubriques/societe" },
    { label: "Musique", href: "/rubriques/musique" },
    { label: "Culture", href: "/rubriques/culture" },
    { label: "Sport", href: "/rubriques/sport" },
    { label: "Vérification IA", href: "/verification" },
  ],
  mobileNav: [
    { label: "Actualités", href: "/rubriques/actualites" },
    { label: "Société", href: "/rubriques/societe" },
    { label: "Musique", href: "/rubriques/musique" },
    { label: "Culture", href: "/rubriques/culture" },
    { label: "Sport", href: "/rubriques/sport" },
    { label: "Formats", href: "/formats" },
    { label: "VoixAfrica+ TV", href: "/tv" },
    { label: "Hall of Fame", href: "/hall-of-fame" },
    { label: "Explorer l'Afrique", href: "/explorer-afrique" },
    { label: "Honors", href: "/honors" },
    { label: "Événements", href: "/evenements" },
    { label: "Le QG", href: "/link" },
    { label: "Recherche", href: "/recherche" },
    { label: "Vérification IA", href: "/verification" },
  ],
  footerColumns: [
    {
      title: "Rubriques",
      links: [
        { label: "Actualités", href: "/rubriques/actualites" },
        { label: "Société", href: "/rubriques/societe" },
        { label: "Musique", href: "/rubriques/musique" },
        { label: "Culture", href: "/rubriques/culture" },
        { label: "Sport", href: "/rubriques/sport" },
      ],
    },
    {
      title: "Explorer",
      links: [
        { label: "Formats", href: "/formats" },
        { label: "VoixAfrica+ TV", href: "/tv" },
        { label: "Shorts", href: "/shorts" },
        { label: "Hall of Fame", href: "/hall-of-fame" },
        { label: "Explorer l'Afrique", href: "/explorer-afrique" },
        { label: "Honors", href: "/honors" },
        { label: "Événements", href: "/evenements" },
        { label: "Vérification IA", href: "/verification" },
        { label: "Le QG (tous nos liens)", href: "/link" },
      ],
    },
    {
      title: "VoixAfrica+",
      links: [
        { label: "À propos", href: "/a-propos" },
        { label: "Studio", href: "/studio" },
        { label: "Publicité", href: "/publicite" },
        { label: "Pashove", href: "/pashove" },
        { label: "Contact", href: "/contact" },
        { label: "Proposer un sujet", href: "/proposer-un-sujet" },
      ],
    },
  ],
  legal: [
    { label: "Mentions légales", href: "/mentions-legales" },
    { label: "Confidentialité", href: "/confidentialite" },
    { label: "CGU", href: "/cgu" },
    { label: "Charte des commentaires", href: "/charte-commentaires" },
  ],
  mobileFooter: {
    about: "À propos",
    contact: "Contact",
    propose: "Proposer un sujet",
  },
  bottomNav: {
    home: "Accueil",
    news: "Actualités",
    tv: "TV",
    honors: "Honors",
    menu: "Plus",
    search: "Recherche",
    install: "Installer l'application",
  },
  footer: {
    tagline: "La voix qui vous informe, vous inspire et vous propulse.",
    newsletter: "Newsletter",
    copyright: "© 2026 VoixAfrica+. Tous droits réservés.",
  },
  home: {
    hero: [
      {
        kicker: "Le QG de l'information panafricaine",
        title: "L'Afrique en direct",
        accent: "24h/24",
        subtitle:
          "La voix qui vous informe, vous inspire et vous propulse. Plongez au cœur des récits du continent.",
        cta: "Lire les actualités",
      },
      {
        kicker: "Culture",
        title: "Les récits qui nous",
        accent: "définissent",
        subtitle:
          "Arts, patrimoine et idées : ce que le continent raconte au monde, sans filtre.",
        cta: "Explorer la culture",
      },
      {
        kicker: "Musique",
        title: "Le son d'une",
        accent: "génération",
        subtitle:
          "Afrobeats, amapiano, rap : les rythmes africains qui font danser la planète.",
        cta: "Écouter les voix",
      },
      {
        kicker: "Sport",
        title: "La passion",
        accent: "sans frontières",
        subtitle:
          "Terrain, vestiaires, exploits : l'Afrique qui gagne et qui inspire.",
        cta: "Voir le sport",
      },
      {
        kicker: "Société",
        title: "Des vies qui",
        accent: "inspirent",
        subtitle:
          "Portraits et enquêtes au plus près des réalités, des combats et des réussites du continent.",
        cta: "Lire les portraits",
      },
    ],
    scrollText:
      "L'Afrique ne demande plus la parole. Elle la prend et la propulse.",
    featured: "À la une",
    hall: {
      subtitle: "Mémoire des excellences",
      title: "Hall of Fame Africa",
      description:
        "Explorez les records officiels, les performances et les distinctions qui inscrivent l'Afrique dans l'histoire mondiale.",
    },
    pashove: {
      subtitle: "Propulsez vos projets",
      title: "Lancez votre boutique en ligne",
      description:
        "Avec notre partenaire Pashove, vendez vos produits et services, gérez vos commandes WhatsApp et développez votre activité.",
    },
  },
  article: {
    by: "Par",
    reading: "min de lecture",
    views: "vues",
    comments: "Commentaires",
    noComments: "Aucun commentaire publié. Soyez la première voix à réagir.",
    leaveComment: "Laisser un commentaire",
    emailNote: "Votre adresse email ne sera jamais affichée.",
  },
  category: {
    kicker: "Rubrique",
    published: "publié",
    intro: "le meilleur de la rédaction VoixAfrica+.",
    empty: "Aucun article publié dans cette rubrique pour le moment.",
  },
  honors: {
    kicker: "VoixAfrica+ Honors",
    title: "Célébrer celles et ceux qui font le continent.",
    description:
      "Le public propose, la rédaction vérifie, le continent vote. Vingt catégories pour reconnaître les voix, les talents et les engagements.",
    steps: [
      {
        title: "Le public propose",
        text: "Vous soumettez un nom, un pays, une catégorie et une justification.",
      },
      {
        title: "La rédaction vérifie",
        text: "Chaque proposition est vérifiée et documentée avant d'être retenue.",
      },
      {
        title: "Le continent vote",
        text: "Les nommés sont soumis au vote du public pendant la période officielle.",
      },
    ],
    categories: "Les 20 catégories",
    phases: {
      proposals: "Propositions ouvertes",
      voting: "Vote ouvert",
      results: "Résultats publiés",
    },
    nominees: "Les nommés",
    results: "Résultats",
    votes: "votes exprimés",
    voteOne: "vote",
    voteMany: "votes",
    voteButton: "Voter",
    voted: "Voté ✓",
    voting: "…",
  },
};

type MessagesShape = typeof fr;

const en: MessagesShape = {
  language: { label: "Language", fr: "FR", en: "EN" },
  headerNav: [
    { label: "News", href: "/rubriques/actualites" },
    { label: "Society", href: "/rubriques/societe" },
    { label: "Music", href: "/rubriques/musique" },
    { label: "Culture", href: "/rubriques/culture" },
    { label: "Sport", href: "/rubriques/sport" },
    { label: "AI fact-check", href: "/verification" },
  ],
  mobileNav: [
    { label: "News", href: "/rubriques/actualites" },
    { label: "Society", href: "/rubriques/societe" },
    { label: "Music", href: "/rubriques/musique" },
    { label: "Culture", href: "/rubriques/culture" },
    { label: "Sport", href: "/rubriques/sport" },
    { label: "Formats", href: "/formats" },
    { label: "VoixAfrica+ TV", href: "/tv" },
    { label: "Hall of Fame", href: "/hall-of-fame" },
    { label: "Explore Africa", href: "/explorer-afrique" },
    { label: "Honors", href: "/honors" },
    { label: "Events", href: "/evenements" },
    { label: "The Hub", href: "/link" },
    { label: "Search", href: "/recherche" },
    { label: "AI fact-check", href: "/verification" },
  ],
  footerColumns: [
    {
      title: "Sections",
      links: [
        { label: "News", href: "/rubriques/actualites" },
        { label: "Society", href: "/rubriques/societe" },
        { label: "Music", href: "/rubriques/musique" },
        { label: "Culture", href: "/rubriques/culture" },
        { label: "Sport", href: "/rubriques/sport" },
      ],
    },
    {
      title: "Explore",
      links: [
        { label: "Formats", href: "/formats" },
        { label: "VoixAfrica+ TV", href: "/tv" },
        { label: "Shorts", href: "/shorts" },
        { label: "Hall of Fame", href: "/hall-of-fame" },
        { label: "Explore Africa", href: "/explorer-afrique" },
        { label: "Honors", href: "/honors" },
        { label: "Events", href: "/evenements" },
        { label: "AI fact-check", href: "/verification" },
        { label: "The Hub (all links)", href: "/link" },
      ],
    },
    {
      title: "VoixAfrica+",
      links: [
        { label: "About", href: "/a-propos" },
        { label: "Studio", href: "/studio" },
        { label: "Advertising", href: "/publicite" },
        { label: "Pashove", href: "/pashove" },
        { label: "Contact", href: "/contact" },
        { label: "Suggest a story", href: "/proposer-un-sujet" },
      ],
    },
  ],
  legal: [
    { label: "Legal notice", href: "/mentions-legales" },
    { label: "Privacy", href: "/confidentialite" },
    { label: "Terms", href: "/cgu" },
    { label: "Comment charter", href: "/charte-commentaires" },
  ],
  mobileFooter: {
    about: "About",
    contact: "Contact",
    propose: "Suggest a story",
  },
  bottomNav: {
    home: "Home",
    news: "News",
    tv: "TV",
    honors: "Honors",
    menu: "More",
    search: "Search",
    install: "Install the app",
  },
  footer: {
    tagline: "The voice that informs, inspires and propels you.",
    newsletter: "Newsletter",
    copyright: "© 2026 VoixAfrica+. All rights reserved.",
  },
  home: {
    hero: [
      {
        kicker: "The home of pan-African news",
        title: "Africa live",
        accent: "24/7",
        subtitle:
          "The voice that informs, inspires and propels you. Dive into the stories shaping the continent.",
        cta: "Read the news",
      },
      {
        kicker: "Culture",
        title: "The stories that",
        accent: "define us",
        subtitle:
          "Arts, heritage and ideas: what the continent tells the world, unfiltered.",
        cta: "Explore culture",
      },
      {
        kicker: "Music",
        title: "The sound of a",
        accent: "generation",
        subtitle:
          "Afrobeats, amapiano, rap: the African rhythms making the planet dance.",
        cta: "Listen to the voices",
      },
      {
        kicker: "Sport",
        title: "Passion",
        accent: "without borders",
        subtitle:
          "The pitch, the locker room, the feats: Africa winning and inspiring.",
        cta: "See the sport",
      },
      {
        kicker: "Society",
        title: "Lives that",
        accent: "inspire",
        subtitle:
          "Portraits and investigations close to the realities, struggles and triumphs of the continent.",
        cta: "Read the portraits",
      },
    ],
    scrollText:
      "Africa no longer asks for the floor. It takes it and propels it forward.",
    featured: "Top stories",
    hall: {
      subtitle: "Memory of excellence",
      title: "Hall of Fame Africa",
      description:
        "Explore official records, performances and honours that write Africa into world history.",
    },
    pashove: {
      subtitle: "Power your projects",
      title: "Launch your online store",
      description:
        "With our partner Pashove, sell your products and services, manage WhatsApp orders and grow your business.",
    },
  },
  article: {
    by: "By",
    reading: "min read",
    views: "views",
    comments: "Comments",
    noComments: "No comments yet. Be the first voice to react.",
    leaveComment: "Leave a comment",
    emailNote: "Your email address will never be displayed.",
  },
  category: {
    kicker: "Section",
    published: "published",
    intro: "the best of the VoixAfrica+ newsroom.",
    empty: "No articles published in this section yet.",
  },
  honors: {
    kicker: "VoixAfrica+ Honors",
    title: "Celebrating the people shaping the continent.",
    description:
      "The public nominates, the newsroom verifies, the continent votes. Twenty categories honouring voices, talent and commitment.",
    steps: [
      {
        title: "The public nominates",
        text: "Submit a name, a country, a category and a justification.",
      },
      {
        title: "The newsroom verifies",
        text: "Every proposal is checked and documented before being shortlisted.",
      },
      {
        title: "The continent votes",
        text: "Nominees go to a public vote during the official voting period.",
      },
    ],
    categories: "The 20 categories",
    phases: {
      proposals: "Proposals open",
      voting: "Voting open",
      results: "Results published",
    },
    nominees: "The nominees",
    results: "Results",
    votes: "votes cast",
    voteOne: "vote",
    voteMany: "votes",
    voteButton: "Vote",
    voted: "Voted ✓",
    voting: "…",
  },
};

export const MESSAGES: Record<Locale, MessagesShape> = { fr, en };

export function getMessages(locale: Locale): MessagesShape {
  return MESSAGES[locale];
}

export type Messages = MessagesShape;
