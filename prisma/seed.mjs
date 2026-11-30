// Seed de démonstration pour VoixAfrica+ (Prisma 8 / contract-first).
// Usage : npm run seed   (charge .env via `node --env-file=.env`)
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import contractJson from "./contract.json" with { type: "json" };

const contract = contractFromJson(contractJson);
const db = postgres({ contract, url: process.env.DATABASE_URL });

const CATEGORIES = [
  { slug: "actualites", nameFr: "Actualités", nameEn: "News" },
  { slug: "societe", nameFr: "Société", nameEn: "Society" },
  { slug: "musique", nameFr: "Musique", nameEn: "Music" },
  { slug: "culture", nameFr: "Culture", nameEn: "Culture" },
  { slug: "sport", nameFr: "Sport", nameEn: "Sport" },
];

const ARTICLES = [
  {
    slug: "bienvenue-sur-voixafrica-plus",
    titleFr: "Bienvenue sur VoixAfrica+ : le nouveau QG de l'information panafricaine",
    titleEn: "Welcome to VoixAfrica+: the new home of pan-African news",
    contentFr:
      "C'est officiel : VoixAfrica+ est en ligne. Notre mission est simple — vous informer, vous inspirer et vous propulser. Actualités, culture, musique, sport et portraits : retrouvez chaque jour les récits qui font bouger le continent, racontés par ceux qui les vivent.",
    contentEn:
      "It's official: VoixAfrica+ is live. Our mission is simple — inform, inspire and propel you. News, culture, music, sport and portraits: every day, the stories moving the continent, told by the people living them.",
    category: "actualites",
    imageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200",
    isFeatured: true,
  },
  {
    slug: "afrobeats-cartographie-des-sons-africains",
    titleFr: "Afrobeats : la grande cartographie des sons africains",
    titleEn: "Afrobeats: mapping the sounds of Africa",
    contentFr:
      "De Lagos à Accra, de Johannesburg à Abidjan, une nouvelle génération de producteurs réinvente les sonorités du continent. Enquête sur les studios, les rythmes et les collaborations qui font danser la planète entière.",
    contentEn:
      "From Lagos to Accra, Johannesburg to Abidjan, a new generation of producers is reinventing the continent's sound. A deep dive into the studios, rhythms and collaborations making the whole planet dance.",
    category: "musique",
    imageUrl:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1200",
    isFeatured: true,
  },
  {
    slug: "can-2025-le-reveil-des-lions",
    titleFr: "CAN 2025 : le réveil des Lions et la nouvelle génération dorée",
    titleEn: "AFCON 2025: the Lions awaken and a new golden generation",
    contentFr:
      "Entre cadres expérimentés et talents issus des centres de formation locaux, les sélections africaines préparent une Coupe d'Afrique des Nations plus disputée que jamais. Décryptage des forces en présence.",
    contentEn:
      "Between seasoned leaders and talents from local academies, African national teams are preparing for the most competitive Africa Cup of Nations yet. A breakdown of the contenders.",
    category: "sport",
    imageUrl:
      "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1200",
    isFeatured: false,
  },
];

async function main() {
  const categories = new Map();

  for (const data of CATEGORIES) {
    const existing = await db.orm.public.Category.where({ slug: data.slug }).first();
    const category = existing ?? (await db.orm.public.Category.create(data));
    categories.set(data.slug, category);
  }

  let author = await db.orm.public.User.where({
    email: "redaction@voixafrica.plus",
  }).first();

  if (!author) {
    author = await db.orm.public.User.create({
      email: "redaction@voixafrica.plus",
      name: "Rédaction VoixAfrica+",
      // Sera remplacé par un vrai hash lors de l'ajout de l'authentification admin.
      password: "CHANGE_ME",
      role: "ADMIN",
    });
  }

  for (const data of ARTICLES) {
    const existing = await db.orm.public.Article.where({ slug: data.slug }).first();
    if (existing) {
      console.log(`↷ Article déjà présent : ${data.slug}`);
      continue;
    }

    const { category, ...fields } = data;
    await db.orm.public.Article.create({
      ...fields,
      status: "PUBLISHED",
      publishedAt: new Date(),
      authorId: author.id,
      categoryId: categories.get(category).id,
    });
    console.log(`✓ Article créé : ${data.slug}`);
  }

  console.log("\nSeed terminé. Recharge http://localhost:3000");
}

try {
  await main();
} catch (error) {
  console.error("Seed échoué :", error);
  process.exitCode = 1;
} finally {
  await db.close();
}
