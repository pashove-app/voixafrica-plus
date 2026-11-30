// Crée ou met à jour un compte admin.
// Usage : node --env-file=.env prisma/create-admin.mjs email motdepasse
import { randomBytes, scryptSync } from "node:crypto";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import contractJson from "./contract.json" with { type: "json" };

const email = (process.argv[2] ?? process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
const password = process.argv[3] ?? process.env.ADMIN_PASSWORD ?? "";

if (!email || !password) {
  console.error("Usage : node --env-file=.env prisma/create-admin.mjs <email> <motdepasse>");
  process.exit(1);
}

if (password.length < 10) {
  console.error("Le mot de passe doit contenir au moins 10 caractères.");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");
const stored = `scrypt:${salt}:${hash}`;

const db = postgres({ contract: contractFromJson(contractJson), url: process.env.DATABASE_URL });

const existing = await db.orm.public.User.where({ email }).first();

if (existing) {
  await db.orm.public.User.where({ id: existing.id }).update({
    password: stored,
    role: "ADMIN",
  });
  console.log(`✓ Mot de passe mis à jour pour ${email}`);
} else {
  await db.orm.public.User.create({
    email,
    name: "Administrateur VoixAfrica+",
    password: stored,
    role: "ADMIN",
  });
  console.log(`✓ Compte admin créé : ${email}`);
}

await db.close();
