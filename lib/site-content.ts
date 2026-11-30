/** Contenus statiques de la plateforme (remplaçables par le CMS plus tard). */

export const SOCIAL_LINKS = [
  {
    key: "youtube",
    label: "YouTube",
    handle: "@voixafricaplus",
    url: "https://www.youtube.com/@voixafricaplus",
    image:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=800",
  },
  {
    key: "tiktok",
    label: "TikTok",
    handle: "@voixafricaplus",
    url: "https://www.tiktok.com/@voixafricaplus",
    image:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800",
  },
  {
    key: "instagram",
    label: "Instagram",
    handle: "@voixafricaplus",
    url: "https://www.instagram.com/voixafricaplus",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=800",
  },
  {
    key: "facebook",
    label: "Facebook",
    handle: "VoixAfrica+",
    url: "https://www.facebook.com/voixafricaplus",
    image:
      "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=800",
  },
];

export const WHATSAPP_URL = "https://wa.me/22370000000";

export const FORMATS = [
  {
    number: "01",
    slug: "tv",
    title: "VoixAfrica+ TV",
    description:
      "Le rendez-vous vidéo : décryptages, plateaux et grands entretiens.",
    href: "/tv",
    image:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=1200",
  },
  {
    number: "02",
    slug: "shorts",
    title: "Shorts",
    description: "Le format vertical, rapide et incisif, pensé pour mobile.",
    href: "/shorts",
    image:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1200",
  },
  {
    number: "03",
    slug: "interviews",
    title: "Interviews",
    description: "Ceux qui font l'Afrique racontent, sans filtre.",
    href: "/interviews",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=1200",
  },
  {
    number: "04",
    slug: "dossiers",
    title: "Dossiers",
    description: "Les enquêtes de fond et les grands récits du continent.",
    href: "/dossiers",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200",
  },
];

export const TV_EPISODES = [
  { title: "Inside VoixAfrica+ : la fabrique de l'info", duration: "24 min", type: "Inside" },
  { title: "Portrait : les nouveaux visages de la tech africaine", duration: "18 min", type: "Portrait" },
  { title: "Le grand plateau : culture et diaspora", duration: "42 min", type: "Plateau" },
  { title: "Positive Afrique : solutions locales", duration: "12 min", type: "Positive" },
  { title: "Décryptage : l'économie créative", duration: "21 min", type: "Décryptage" },
  { title: "Reportage : une semaine à Lagos", duration: "27 min", type: "Reportage" },
];

export const SHORTS = [
  { title: "3 chiffres sur la jeunesse africaine", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=700" },
  { title: "Le rythme qui fait danser le continent", image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=700" },
  { title: "Le geste qui a marqué la CAN", image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=700" },
  { title: "Une minute avec un créateur", image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=700" },
  { title: "La ville qui ne dort jamais", image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=700" },
  { title: "Le mot du jour : ubuntu", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=700" },
];

export interface RecordEntry {
  slug: string;
  name: string;
  country: string;
  domain: string;
  recordValue: string;
  recordTitle: string;
  description: string;
  sourceUrl: string;
}

export const HALL_OF_FAME: RecordEntry[] = [
  {
    slug: "eliud-kipchoge",
    name: "Eliud Kipchoge",
    country: "Kenya",
    domain: "Athlétisme",
    recordValue: "2 h 00 min 35 s",
    recordTitle: "Record du monde du marathon",
    description:
      "À Berlin en 2022 puis à nouveau en 2023, le Kényan a repoussé les limites humaines sur 42,195 km. Une discipline de fer, un mental légendaire et une longévité exceptionnelle.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Eliud_Kipchoge",
  },
  {
    slug: "tobi-amusan",
    name: "Tobi Amusan",
    country: "Nigeria",
    domain: "Athlétisme",
    recordValue: "12 s 12",
    recordTitle: "Record du monde du 100 m haies",
    description:
      "En demi-finale des Mondiaux 2022 à Eugene, la Nigériane a signé une course historique, devenant la première Africaine à détenir ce record.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Tobi_Amusan",
  },
  {
    slug: "faith-kipyegon",
    name: "Faith Kipyegon",
    country: "Kenya",
    domain: "Athlétisme",
    recordValue: "3 min 49 s 04",
    recordTitle: "Record du monde du 1 500 m",
    description:
      "Double championne olympique, la Kényane a battu le record du monde du 1 500 m à Paris en 2024, confirmant sa domination sur la distance.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Faith_Kipyegon",
  },
  {
    slug: "mohamed-salah",
    name: "Mohamed Salah",
    country: "Égypte",
    domain: "Football",
    recordValue: "Plus de 200 buts",
    recordTitle: "Meilleur buteur africain de Premier League",
    description:
      "L'Égyptien a dépassé Didier Drogba au classement des buteurs africains de l'histoire de la Premier League, devenant une référence absolue du football européen.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Mohamed_Salah",
  },
  {
    slug: "wangari-maathai",
    name: "Wangari Maathai",
    country: "Kenya",
    domain: "Environnement",
    recordValue: "Nobel de la Paix 2004",
    recordTitle: "Première femme africaine lauréate",
    description:
      "Fondatrice du mouvement de la Ceinture verte, elle a lié écologie, droits des femmes et démocratie. Son héritage continue d'inspirer les militants du climat.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Wangari_Maathai",
  },
  {
    slug: "aliko-dangote",
    name: "Aliko Dangote",
    country: "Nigeria",
    domain: "Économie",
    recordValue: "1re fortune d'Afrique",
    recordTitle: "Industriel panafricain",
    description:
      "Du ciment à la raffinerie, il a bâti un empire industriel continental et incarné la possibilité d'une souveraineté économique africaine.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Aliko_Dangote",
  },
  {
    slug: "chimamanda-ngozi-adichie",
    name: "Chimamanda Ngozi Adichie",
    country: "Nigeria",
    domain: "Littérature",
    recordValue: "Traduite en 30+ langues",
    recordTitle: "Voix majeure de la littérature mondiale",
    description:
      "Romancière et essayiste, elle a imposé une écriture qui pense l'Afrique contemporaine et le féminisme au monde entier.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Chimamanda_Ngozi_Adichie",
  },
  {
    slug: "samuel-etoo",
    name: "Samuel Eto'o",
    country: "Cameroun",
    domain: "Football",
    recordValue: "3 Ligues des champions",
    recordTitle: "Légende du football africain",
    description:
      "Triple vainqueur de la Ligue des champions et quadruple joueur africain de l'année, il reste l'un des plus grands attaquants du continent.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Samuel_Eto%27o",
  },
];

export const HOF_DOMAINS = ["Tous", "Athlétisme", "Football", "Économie", "Littérature", "Environnement"];

export const HONORS_CATEGORIES = [
  "Créateur de l'année",
  "Voix de l'année",
  "Artiste musical",
  "Révélation musicale",
  "Sportif de l'année",
  "Sportive de l'année",
  "Entrepreneur",
  "Start-up",
  "Journaliste",
  "Podcast",
  "Créateur digital",
  "Film / Série",
  "Livre",
  "Mode",
  "Design",
  "Cuisine",
  "Environnement",
  "Engagement citoyen",
  "Innovation tech",
  "Personnalité diaspora",
];

export interface EventEntry {
  slug: string;
  title: string;
  city: string;
  country: string;
  date: string;
  category: string;
  description: string;
  image: string;
}

export const EVENTS: EventEntry[] = [
  {
    slug: "nuits-afrobeats",
    title: "Les Nuits Afrobeats",
    city: "Abidjan",
    country: "Côte d'Ivoire",
    date: "12 mars 2026",
    category: "Musique",
    description: "Trois scènes, vingt artistes et une nuit pour célébrer les sons du continent.",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1000",
  },
  {
    slug: "sommet-creatif",
    title: "Sommet des Industries Créatives",
    city: "Dakar",
    country: "Sénégal",
    date: "4 avril 2026",
    category: "Business",
    description: "Rencontres entre créateurs, marques et investisseurs de l'économie culturelle.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1000",
  },
  {
    slug: "derby-des-capitales",
    title: "Derby des Capitales",
    city: "Bamako",
    country: "Mali",
    date: "18 avril 2026",
    category: "Sport",
    description: "Le grand rendez-vous football du Sahel, entre passion et fraternité.",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1000",
  },
  {
    slug: "expo-memoire",
    title: "Expo Mémoire d'Afrique",
    city: "Cotonou",
    country: "Bénin",
    date: "9 mai 2026",
    category: "Culture",
    description: "Une exposition immersive sur les patrimoines et les récits du continent.",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=1000",
  },
  {
    slug: "tech-africa-forum",
    title: "Tech Africa Forum",
    city: "Kigali",
    country: "Rwanda",
    date: "22 juin 2026",
    category: "Tech",
    description: "Les bâtisseurs de la tech africaine se retrouvent pour trois jours de conférences.",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=1000",
  },
  {
    slug: "honors-ceremonie",
    title: "VoixAfrica+ Honors — Cérémonie",
    city: "Bamako",
    country: "Mali",
    date: "12 décembre 2026",
    category: "Événement",
    description: "La grande soirée qui célèbre celles et ceux qui font vibrer le continent.",
    image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1000",
  },
];

export interface CountryEntry {
  name: string;
  slug: string;
  region: string;
}

const COUNTRY_NAMES: Array<[string, string]> = [
  ["Algérie", "Afrique du Nord"], ["Égypte", "Afrique du Nord"], ["Libye", "Afrique du Nord"],
  ["Maroc", "Afrique du Nord"], ["Soudan", "Afrique du Nord"], ["Tunisie", "Afrique du Nord"],
  ["Bénin", "Afrique de l'Ouest"], ["Burkina Faso", "Afrique de l'Ouest"], ["Cabo Verde", "Afrique de l'Ouest"],
  ["Côte d'Ivoire", "Afrique de l'Ouest"], ["Gambie", "Afrique de l'Ouest"], ["Ghana", "Afrique de l'Ouest"],
  ["Guinée", "Afrique de l'Ouest"], ["Guinée-Bissau", "Afrique de l'Ouest"], ["Liberia", "Afrique de l'Ouest"],
  ["Mali", "Afrique de l'Ouest"], ["Mauritanie", "Afrique de l'Ouest"], ["Niger", "Afrique de l'Ouest"],
  ["Nigeria", "Afrique de l'Ouest"], ["Sénégal", "Afrique de l'Ouest"], ["Sierra Leone", "Afrique de l'Ouest"],
  ["Togo", "Afrique de l'Ouest"],
  ["Cameroun", "Afrique centrale"], ["République centrafricaine", "Afrique centrale"], ["Tchad", "Afrique centrale"],
  ["Congo", "Afrique centrale"], ["République démocratique du Congo", "Afrique centrale"], ["Gabon", "Afrique centrale"],
  ["Guinée équatoriale", "Afrique centrale"], ["São Tomé-et-Príncipe", "Afrique centrale"],
  ["Burundi", "Afrique de l'Est"], ["Comores", "Afrique de l'Est"], ["Djibouti", "Afrique de l'Est"],
  ["Érythrée", "Afrique de l'Est"], ["Éthiopie", "Afrique de l'Est"], ["Kenya", "Afrique de l'Est"],
  ["Madagascar", "Afrique de l'Est"], ["Malawi", "Afrique de l'Est"], ["Maurice", "Afrique de l'Est"],
  ["Mozambique", "Afrique de l'Est"], ["Ouganda", "Afrique de l'Est"], ["Rwanda", "Afrique de l'Est"],
  ["Seychelles", "Afrique de l'Est"], ["Somalie", "Afrique de l'Est"], ["Soudan du Sud", "Afrique de l'Est"],
  ["Tanzanie", "Afrique de l'Est"], ["Zambie", "Afrique de l'Est"], ["Zimbabwe", "Afrique de l'Est"],
  ["Afrique du Sud", "Afrique australe"], ["Angola", "Afrique australe"], ["Botswana", "Afrique australe"],
  ["Eswatini", "Afrique australe"], ["Lesotho", "Afrique australe"], ["Namibie", "Afrique australe"],
];

export function slugifyName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const COUNTRIES: CountryEntry[] = COUNTRY_NAMES.map(([name, region]) => ({
  name,
  region,
  slug: slugifyName(name),
}));

export const COUNTRY_REGIONS = [
  "Toutes",
  "Afrique du Nord",
  "Afrique de l'Ouest",
  "Afrique centrale",
  "Afrique de l'Est",
  "Afrique australe",
];

export function getCountry(slug: string): CountryEntry | undefined {
  return COUNTRIES.find((country) => country.slug === slug);
}

export function getRecord(slug: string): RecordEntry | undefined {
  return HALL_OF_FAME.find((record) => record.slug === slug);
}
