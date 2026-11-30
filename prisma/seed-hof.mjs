// Seed du Hall of Fame (idempotent par slug).
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import contractJson from "./contract.json" with { type: "json" };

const db = postgres({ contract: contractFromJson(contractJson), url: process.env.DATABASE_URL });

const RECORDS = [
  {
    slug: "eliud-kipchoge", name: "Eliud Kipchoge", country: "Kenya", domain: "Athlétisme",
    recordValue: "2 h 00 min 35 s", recordTitle: "Record du monde du marathon",
    description: "À Berlin en 2022 puis à nouveau en 2023, le Kényan a repoussé les limites humaines sur 42,195 km. Une discipline de fer, un mental légendaire et une longévité exceptionnelle.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Eliud_Kipchoge",
  },
  {
    slug: "tobi-amusan", name: "Tobi Amusan", country: "Nigeria", domain: "Athlétisme",
    recordValue: "12 s 12", recordTitle: "Record du monde du 100 m haies",
    description: "En demi-finale des Mondiaux 2022 à Eugene, la Nigériane a signé une course historique, devenant la première Africaine à détenir ce record.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Tobi_Amusan",
  },
  {
    slug: "faith-kipyegon", name: "Faith Kipyegon", country: "Kenya", domain: "Athlétisme",
    recordValue: "3 min 49 s 04", recordTitle: "Record du monde du 1 500 m",
    description: "Double championne olympique, la Kényane a battu le record du monde du 1 500 m à Paris en 2024, confirmant sa domination sur la distance.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Faith_Kipyegon",
  },
  {
    slug: "mohamed-salah", name: "Mohamed Salah", country: "Égypte", domain: "Football",
    recordValue: "Plus de 200 buts", recordTitle: "Meilleur buteur africain de Premier League",
    description: "L'Égyptien a dépassé Didier Drogba au classement des buteurs africains de l'histoire de la Premier League, devenant une référence absolue du football européen.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Mohamed_Salah",
  },
  {
    slug: "wangari-maathai", name: "Wangari Maathai", country: "Kenya", domain: "Environnement",
    recordValue: "Nobel de la Paix 2004", recordTitle: "Première femme africaine lauréate",
    description: "Fondatrice du mouvement de la Ceinture verte, elle a lié écologie, droits des femmes et démocratie. Son héritage continue d'inspirer les militants du climat.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Wangari_Maathai",
  },
  {
    slug: "aliko-dangote", name: "Aliko Dangote", country: "Nigeria", domain: "Économie",
    recordValue: "1re fortune d'Afrique", recordTitle: "Industriel panafricain",
    description: "Du ciment à la raffinerie, il a bâti un empire industriel continental et incarné la possibilité d'une souveraineté économique africaine.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Aliko_Dangote",
  },
  {
    slug: "chimamanda-ngozi-adichie", name: "Chimamanda Ngozi Adichie", country: "Nigeria", domain: "Littérature",
    recordValue: "Traduite en 30+ langues", recordTitle: "Voix majeure de la littérature mondiale",
    description: "Romancière et essayiste, elle a imposé une écriture qui pense l'Afrique contemporaine et le féminisme au monde entier.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Chimamanda_Ngozi_Adichie",
  },
  {
    slug: "samuel-etoo", name: "Samuel Eto'o", country: "Cameroun", domain: "Football",
    recordValue: "3 Ligues des champions", recordTitle: "Légende du football africain",
    description: "Triple vainqueur de la Ligue des champions et quadruple joueur africain de l'année, il reste l'un des plus grands attaquants du continent.",
    sourceUrl: "https://fr.wikipedia.org/wiki/Samuel_Eto%27o",
  },
];

let created = 0;
for (const [index, record] of RECORDS.entries()) {
  const existing = await db.orm.public.HallOfFame.where({ slug: record.slug }).first();
  if (existing) continue;
  await db.orm.public.HallOfFame.create({ ...record, numero: index + 1 });
  created += 1;
}

console.log(`Hall of Fame : ${created} fiche(s) créée(s)`);
await db.close();
