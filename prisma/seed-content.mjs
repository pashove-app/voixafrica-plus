// Seed des pays (54) et des événements (idempotent par slug).
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import contractJson from "./contract.json" with { type: "json" };
import COUNTRY_NAMES from "../lib/countries.json" with { type: "json" };

const db = postgres({ contract: contractFromJson(contractJson), url: process.env.DATABASE_URL });

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

let countriesCreated = 0;
for (const [name, region] of COUNTRY_NAMES) {
  const slug = slugify(name);
  const existing = await db.orm.public.Country.where({ slug }).first();
  if (existing) continue;
  await db.orm.public.Country.create({
    slug,
    name,
    region,
    description: `Découvrez l'actualité du ${name} : politique, culture, sport et société. VoixAfrica+ suit les récits et les voix de la région ${region.toLowerCase()}.`,
  });
  countriesCreated += 1;
}

const EVENTS = [
  {
    slug: "nuits-afrobeats", title: "Les Nuits Afrobeats", city: "Abidjan", country: "Côte d'Ivoire",
    date: "12 mars 2026", category: "Musique",
    description: "Trois scènes, vingt artistes et une nuit pour célébrer les sons du continent.",
    imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1000",
  },
  {
    slug: "sommet-creatif", title: "Sommet des Industries Créatives", city: "Dakar", country: "Sénégal",
    date: "4 avril 2026", category: "Business",
    description: "Rencontres entre créateurs, marques et investisseurs de l'économie culturelle.",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1000",
  },
  {
    slug: "derby-des-capitales", title: "Derby des Capitales", city: "Bamako", country: "Mali",
    date: "18 avril 2026", category: "Sport",
    description: "Le grand rendez-vous football du Sahel, entre passion et fraternité.",
    imageUrl: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1000",
  },
  {
    slug: "expo-memoire", title: "Expo Mémoire d'Afrique", city: "Cotonou", country: "Bénin",
    date: "9 mai 2026", category: "Culture",
    description: "Une exposition immersive sur les patrimoines et les récits du continent.",
    imageUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=1000",
  },
  {
    slug: "tech-africa-forum", title: "Tech Africa Forum", city: "Kigali", country: "Rwanda",
    date: "22 juin 2026", category: "Tech",
    description: "Les bâtisseurs de la tech africaine se retrouvent pour trois jours de conférences.",
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=1000",
  },
  {
    slug: "honors-ceremonie", title: "VoixAfrica+ Honors — Cérémonie", city: "Bamako", country: "Mali",
    date: "12 décembre 2026", category: "Événement",
    description: "La grande soirée qui célèbre celles et ceux qui font vibrer le continent.",
    imageUrl: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1000",
  },
];

let eventsCreated = 0;
for (const event of EVENTS) {
  const existing = await db.orm.public.Event.where({ slug: event.slug }).first();
  if (existing) continue;
  await db.orm.public.Event.create(event);
  eventsCreated += 1;
}

console.log(`Pays créés: ${countriesCreated} — Événements créés: ${eventsCreated}`);
await db.close();
