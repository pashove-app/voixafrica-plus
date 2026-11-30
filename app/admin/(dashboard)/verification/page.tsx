import Link from "next/link";
import { connection } from "next/server";
import { SITE_URL } from "@/lib/site";
import { selfHostedUrl } from "@/lib/tts";
import { LOCAL_LANGUAGES_ENABLED } from "@/lib/features";

export const instant = false;

function Status({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
        ok
          ? "bg-emerald-500/15 text-emerald-400"
          : "bg-[#F2A007]/15 text-[#F2A007]"
      }`}
    >
      {ok ? "Configuré" : label}
    </span>
  );
}

export default async function AdminVerificationPage() {
  await connection();

  const anthropic = Boolean(
    process.env["ANTHROPIC_API_KEY"] || process.env["ANTHROPIC_AUTH_TOKEN"],
  );
  const whatsapp = Boolean(
    process.env["WHATSAPP_TOKEN"] &&
      process.env["WHATSAPP_PHONE_NUMBER_ID"] &&
      process.env["WHATSAPP_VERIFY_TOKEN"],
  );
  const googleTranslate = Boolean(process.env["GOOGLE_TRANSLATE_API_KEY"]);
  const bambaraSelf = Boolean(selfHostedUrl("bm"));
  const wolofSelf = Boolean(selfHostedUrl("wo"));
  const svara = Boolean(process.env["SVARA_API_KEY"]);
  const soynade = Boolean(process.env["SOYNADE_API_KEY"]);
  const webhookUrl = `${SITE_URL}/api/whatsapp/webhook`;

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-extrabold tracking-tight">
        Vérification IA
      </h1>
      <p className="mt-2 text-sm text-gray-400">
        Assistant de vérification des faits : voix, multilinguisme et WhatsApp.
        La configuration se fait par variables d&apos;environnement.
      </p>

      {!LOCAL_LANGUAGES_ENABLED && (
        <div className="mt-6 rounded-2xl border border-[#F2A007]/40 bg-[#F2A007]/10 p-5">
          <p className="font-bold text-[#F2C15A]">
            Bambara et wolof temporairement désactivés
          </p>
          <p className="mt-2 text-sm text-gray-300">
            Les langues locales sont masquées sur le site public et les API
            refusent les requêtes bm/wo. Le code, les traductions et les
            services TTS restent en place. Pour les réactiver après validation
            par des locuteurs natifs :
          </p>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-[#0B0B0C] p-4 text-xs text-gray-300">
NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES=true
          </pre>
          <p className="mt-2 text-xs text-gray-500">
            Redémarrez ensuite le serveur. Pensez aussi à démarrer
            tts-service et à vérifier les licences des modèles bambara.
          </p>
        </div>
      )}

      <div className="mt-8 space-y-4">
        <div className="rounded-2xl border border-gray-800 bg-[#111112] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-white">Moteur de vérification</p>
            <Status ok={anthropic} label="Clé API manquante" />
          </div>
          <p className="mt-2 text-sm text-gray-400">
            Ajoutez <code className="text-[#F2A007]">ANTHROPIC_API_KEY</code>{" "}
            dans <code className="text-[#F2A007]">.env</code>, puis redémarrez
            le serveur. Le modèle utilisé est Claude Opus 5.5 avec recherche web
            et citations.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111112] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-white">
              Traduction bambara / wolof
            </p>
            <Status
              ok={googleTranslate}
              label="Claude (repli)"
            />
          </div>
          <p className="mt-2 text-sm text-gray-400">
            La vérification est rédigée en français simple puis traduite.
            Ajoutez <code className="text-[#F2A007]">GOOGLE_TRANSLATE_API_KEY</code>{" "}
            pour utiliser Google Translate (orthographe plus standard) ; sinon
            Claude assure la traduction. La version française de référence reste
            toujours affichée.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111112] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-white">
              Voix bambara — service auto-hébergé (gratuit, illimité)
            </p>
            <Status ok={bambaraSelf || svara} label="À démarrer" />
          </div>
          <p className="mt-2 text-sm text-gray-400">
            Démarrez le dossier <code className="text-[#F2A007]">tts-service</code>{" "}
            (<code className="text-[#F2A007]">docker compose up -d --build</code>)
            puis renseignez{" "}
            <code className="text-[#F2A007]">TTS_BAMBARA_URL=http://localhost:8081</code>.
            Aucun coût par caractère. Modèle par défaut : MMS-TTS-bam
            (CC BY-NC 4.0, gratuit et non commercial ; voir la note de licence
            dans le dossier). Fallback payant optionnel :{" "}
            <code className="text-[#F2A007]">SVARA_API_KEY</code>.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111112] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-white">
              Voix wolof — service auto-hébergé (gratuit, illimité)
            </p>
            <Status ok={wolofSelf || soynade} label="À démarrer" />
          </div>
          <p className="mt-2 text-sm text-gray-400">
            Même dossier <code className="text-[#F2A007]">tts-service</code> en
            service wolof, puis{" "}
            <code className="text-[#F2A007]">TTS_WOLOF_URL=http://localhost:8082</code>.
            Modèle Adia_TTS (0,9 B, Apache 2.0, usage commercial autorisé ;
            GPU recommandé). Fallback payant optionnel :{" "}
            <code className="text-[#F2A007]">SOYNADE_API_KEY</code>.
          </p>
        </div>

        <div className="rounded-2xl border border-[#25D366]/30 bg-[#25D366]/5 p-5">
          <p className="font-bold text-white">Installation rapide des voix libres</p>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-[#0B0B0C] p-4 text-xs text-gray-300">
{`cd tts-service
docker compose up -d --build`}
          </pre>
          <p className="mt-2 text-xs text-gray-500">
            Prérequis : Docker. Le premier lancement télécharge les modèles
            (145 Mo bambara, 1,88 Go wolof). Aucune clé API ni limite de
            caractères. Détails et licences : tts-service/README.md.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111112] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-white">WhatsApp Cloud API</p>
            <Status ok={whatsapp} label="À configurer" />
          </div>
          <p className="mt-2 text-sm text-gray-400">
            Variables requises :{" "}
            <code className="text-[#F2A007]">WHATSAPP_TOKEN</code>,{" "}
            <code className="text-[#F2A007]">WHATSAPP_PHONE_NUMBER_ID</code>,{" "}
            <code className="text-[#F2A007]">WHATSAPP_VERIFY_TOKEN</code> et,
            pour la vérification de signature,{" "}
            <code className="text-[#F2A007]">WHATSAPP_APP_SECRET</code>.
          </p>
          <div className="mt-3 rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3">
            <p className="text-xs uppercase tracking-widest text-gray-500">
              URL du webhook (callback)
            </p>
            <p className="mt-1 break-all text-sm text-gray-200">{webhookUrl}</p>
          </div>
          <p className="mt-3 text-xs text-gray-500">
            Dans Meta for Developers → WhatsApp → Configuration, renseignez
            cette URL et le même jeton de vérification. Le webhook doit être
            accessible en HTTPS public. Les notes vocales WhatsApp seront
            prises en charge quand un service de transcription sera branché.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-[#111112] p-5">
          <p className="font-bold text-white">Fonctionnalités actives côté site</p>
          <ul className="mt-3 space-y-2 text-sm text-gray-400">
            <li>· Page publique : FR, EN, bambara, wolof</li>
            <li>· Vérification en français simple puis traduction locale dédiée</li>
            <li>· Version française de référence toujours affichée</li>
            <li>· Voix locales : Svara (bambara) et Soynade (wolof)</li>
            <li>· Saisie vocale navigateur pour FR/EN ; texte pour bm/wo</li>
            <li>· Sources officielles citées avec liens</li>
            <li>· Limitation anti-abus : 6 vérifications par minute et par IP</li>
          </ul>
          <Link
            href="/verification"
            className="mt-4 inline-block text-sm font-bold text-[#F2A007] hover:underline"
          >
            Ouvrir la page publique →
          </Link>
        </div>
      </div>
    </div>
  );
}
