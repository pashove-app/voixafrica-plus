import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/logo";

export const metadata: Metadata = {
  title: { absolute: "Connexion — Admin VoixAfrica+" },
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0B0C] px-6 py-16 text-white">
      <div className="w-full max-w-md">
        <Link href="/" aria-label="VoixAfrica+ — accueil">
          <Logo size={40} />
        </Link>

        <h1 className="mt-10 text-3xl font-extrabold tracking-tight">
          Espace rédaction
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          Connectez-vous pour gérer les articles et les commentaires.
        </p>

        {error && (
          <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
            Email ou mot de passe incorrect.
          </p>
        )}

        <form
          action="/api/admin/login"
          method="post"
          className="mt-8 space-y-4"
        >
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-gray-300"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="username"
              className="w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-gray-300"
            >
              Mot de passe
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
          >
            Se connecter
          </button>
        </form>

        <Link
          href="/"
          className="mt-8 inline-block text-sm text-gray-500 transition-colors hover:text-white"
        >
          ← Retour au site
        </Link>
      </div>
    </div>
  );
}
