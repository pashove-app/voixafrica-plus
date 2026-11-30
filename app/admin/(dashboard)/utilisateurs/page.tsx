import { connection } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const instant = false;

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrateur",
  EDITOR: "Éditeur",
  MODERATOR: "Modérateur",
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; error?: string }>;
}) {
  await connection();

  const { created, error } = await searchParams;
  const current = await getSessionUser();

  const users = await db.orm.public.User.orderBy((user) =>
    user.createdAt.desc(),
  ).all();

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold tracking-tight">Utilisateurs</h1>
      <p className="mt-2 text-sm text-gray-400">
        Comptes de l&apos;équipe : administrateurs, éditeurs et modérateurs.
      </p>

      {created && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Compte créé.
        </p>
      )}
      {error === "duplicate" && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          Un compte existe déjà avec cet email.
        </p>
      )}
      {error === "champs" && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          Vérifiez les champs : email valide et mot de passe de 10 caractères
          minimum.
        </p>
      )}

      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-800">
        <ul className="divide-y divide-gray-800">
          {users.map((user) => (
            <li
              key={user.id}
              className="flex flex-wrap items-center justify-between gap-3 bg-[#111112] px-5 py-4"
            >
              <div>
                <p className="font-medium text-white">
                  {user.name ?? user.email}
                  {current?.id === user.id && (
                    <span className="ml-2 text-xs text-gray-500">(vous)</span>
                  )}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {user.email} · créé le {formatDate(user.createdAt)}
                </p>
              </div>
              <span className="rounded-full bg-gray-800 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gray-300">
                {ROLE_LABELS[user.role] ?? user.role}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {current?.role === "ADMIN" ? (
        <form
          action="/api/admin/users"
          method="post"
          className="mt-10 space-y-4 rounded-2xl border border-gray-800 bg-[#111112] p-6"
        >
          <h2 className="text-lg font-bold">Créer un compte</h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="user-email" className="mb-1 block text-sm text-gray-300">
                Email
              </label>
              <input
                id="user-email"
                name="email"
                type="email"
                required
                className="w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none focus:border-[#F2A007]"
              />
            </div>
            <div>
              <label htmlFor="user-name" className="mb-1 block text-sm text-gray-300">
                Nom affiché
              </label>
              <input
                id="user-name"
                name="name"
                maxLength={120}
                className="w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none focus:border-[#F2A007]"
              />
            </div>
            <div>
              <label htmlFor="user-password" className="mb-1 block text-sm text-gray-300">
                Mot de passe (10 caractères min.)
              </label>
              <input
                id="user-password"
                name="password"
                type="password"
                required
                minLength={10}
                className="w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none focus:border-[#F2A007]"
              />
            </div>
            <div>
              <label htmlFor="user-role" className="mb-1 block text-sm text-gray-300">
                Rôle
              </label>
              <select
                id="user-role"
                name="role"
                className="w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none focus:border-[#F2A007]"
              >
                <option value="EDITOR">Éditeur</option>
                <option value="MODERATOR">Modérateur</option>
                <option value="ADMIN">Administrateur</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
          >
            Créer le compte
          </button>
        </form>
      ) : (
        <p className="mt-8 text-sm text-gray-500">
          Seul un administrateur peut créer des comptes.
        </p>
      )}
    </div>
  );
}
