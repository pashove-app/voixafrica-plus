import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import { Pool } from "pg";
import type { Contract } from "@/prisma/contract.d";
import contractJson from "@/prisma/contract.json" with { type: "json" };

/**
 * Prisma 8 (contract-first) : le contrat émis par `prisma contract emit`
 * est validé une seule fois, puis on construit un client Postgres paresseux.
 */
export const contract = contractFromJson<Contract>(contractJson);

/**
 * Pool géré par l'application :
 * - `idleTimeoutMillis` recycle les connexions avant que Supabase ne les coupe
 *   (c'est ce qui provoquait « Connection terminated unexpectedly ») ;
 * - `on("error")` empêche une connexion inactive fermée par le pooler de faire
 *   échouer la requête en cours ou le processus.
 */
function createPool() {
  const pool = new Pool({
    connectionString: process.env["DATABASE_URL"],
    max: 4,
    idleTimeoutMillis: 15_000,
    connectionTimeoutMillis: 30_000,
    keepAlive: true,
  });

  pool.on("error", (error) => {
    console.error("[db] connexion inactive interrompue :", error.message);
  });

  return pool;
}

function createClient() {
  return postgres({ contract, pg: createPool() });
}

// En développement, Next.js réévalue les modules : on garde un seul pool.
const globalForDb = globalThis as unknown as {
  voixafricaDb?: ReturnType<typeof createClient>;
};

export const db = globalForDb.voixafricaDb ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForDb.voixafricaDb = db;
}
