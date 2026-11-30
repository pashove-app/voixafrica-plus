# Déploiement Vercel — VoixAfrica+

Guide définitif. Le projet est prêt : `npm run build` passe, TypeScript est
propre, ESLint affiche 0 erreur.

> Le bambara et le wolof sont désactivés (`NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES=false`).
> Ne configurez pas les services TTS sur Vercel pour le moment.
>
> **Hugging Face Spaces (2026)** : la création d'un Space Docker/Gradio sur
> `cpu-basic` exige désormais un plan **PRO**. Un compte gratuit reçoit une
> erreur `402`. Les options gratuites sont : Docker sur une machine contrôlée
> (Mac/mini-PC/VM Oracle Always Free) ou un Space Gradio ZeroGPU avec un quota
> très limité. Voir `tts-service/README.md`.

## 1. Variables d'environnement Vercel

### Obligatoires

| Variable | Environnements | Valeur exacte |
|---|---|---|
| `DATABASE_URL` | Production + Preview | Connection string **Session pooler** Supabase (port **5432**), avec le mot de passe. Copiez-la depuis Supabase → Project Settings → Database → Connection string → Session pooler. |
| `AUTH_SECRET` | Production + Preview | Nouveau secret fort : `openssl rand -base64 32`. Ne réutilisez pas le secret local si possible. |
| `SUPABASE_URL` | Production + Preview | Project URL Supabase, ex. `https://xxxxxxxx.supabase.co` (sans slash final). |
| `SUPABASE_SERVICE_ROLE_KEY` | Production + Preview | Clé `service_role` Supabase (Project Settings → API). **Ne jamais l'exposer côté client.** |
| `NEXT_PUBLIC_SITE_URL` | **Production uniquement** | URL finale sans slash final, ex. `https://voixafrica-plus.vercel.app`. À remplacer par le domaine personnalisé ensuite, puis redéployer. |
| `ANTHROPIC_API_KEY` | Production + Preview | Clé API Anthropic (console.anthropic.com). |
| `NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES` | Production + Preview | `false` |

### Optionnelles

| Variable | Quand l'ajouter |
|---|---|
| `GOOGLE_TRANSLATE_API_KEY` | Uniquement si vous réactivez le bambara/wolof. Inutile aujourd'hui. |
| `WHATSAPP_TOKEN` | Quand le bot WhatsApp sera activé. |
| `WHATSAPP_PHONE_NUMBER_ID` | Idem. |
| `WHATSAPP_VERIFY_TOKEN` | Idem (chaîne choisie par vous, à recopier dans Meta). |
| `WHATSAPP_APP_SECRET` | Idem (vérification de signature Meta). |

### À NE PAS mettre sur Vercel

| Variable | Raison |
|---|---|
| `DIRECT_URL` | Utilisée uniquement en local pour les migrations. Le runtime ne s'en sert pas. |
| `TTS_BAMBARA_URL` / `TTS_WOLOF_URL` | Elles pointeraient vers `localhost`, inexistant sur Vercel. Les langues locales sont désactivées. |
| `SVARA_API_KEY`, `SVARA_VOICE`, `SOYNADE_API_KEY`, `SOYNADE_VOICE` | Fallbacks payants, non nécessaires. |
| `HF_TOKEN` | Réservé aux services TTS auto-hébergés. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Uniquement pour le script `prisma/create-admin.mjs`. |
| `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_BASE_URL` | Variables de Claude Code en local, pas de l'application. |
| `VERCEL_URL` | Fournie automatiquement par Vercel. |

### Correspondance avec votre `.env` local

| Clé Vercel | Ce qu'il faut mettre |
|---|---|
| `DATABASE_URL` | La **même valeur** que `DATABASE_URL` dans votre `.env` (session pooler, port 5432). |
| `AUTH_SECRET` | La **même valeur** que `AUTH_SECRET` dans votre `.env` (longue chaîne aléatoire). Ce n'est **pas** l'URL du site. |
| `SUPABASE_URL` | La même valeur que dans `.env`. |
| `SUPABASE_SERVICE_ROLE_KEY` | La même valeur que dans `.env`. |
| `NEXT_PUBLIC_SITE_URL` | **Ne pas copier `http://localhost:3000`.** Laissez vide au premier déploiement, puis mettez `https://votre-projet.vercel.app` et redéployez. |
| `NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES` | `false` |
| `ANTHROPIC_API_KEY` | **Absente de votre `.env`** : il faut créer une clé sur console.anthropic.com (voir ci-dessous). |
| `DIRECT_URL` | **Ne pas ajouter dans Vercel** (uniquement pour les migrations locales). |

### Créer la clé `ANTHROPIC_API_KEY`

1. Ouvrez [console.anthropic.com](https://console.anthropic.com) et connectez-vous.
2. **API Keys → Create Key**, nom : `voixafrica-vercel`.
3. Copiez la clé `sk-ant-...` (affichée une seule fois).
4. Dans Vercel : **New Environment Variable**, nom `ANTHROPIC_API_KEY`, valeur la clé, environnements **Production + Preview**, cochez **Sensitive**.
5. Vérifiez **Billing** : l'API est facturée séparément d'un abonnement Claude Pro/Max. Sans crédits API, la vérification répondra par une erreur.

Sans cette clé, le site fonctionne normalement mais l'assistant `/verification` ne peut pas répondre (message de configuration).

### Règles importantes

- Les valeurs ne doivent pas être entourées de guillemets dans Vercel.
- `NEXT_PUBLIC_*` est figé au moment du build : après modification, **redéployez**.
- Marquez les secrets (`AUTH_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `WHATSAPP_*`) comme **Sensitive** dans Vercel.
- Ne commitez jamais `.env`. Le dépôt contient seulement `.env.example`.

## 2. Pousser le projet sur GitHub

Le dépôt local est déjà initialisé sur la branche `main` et un commit de
déploiement a été créé. Il n'y a pas encore de remote GitHub.

1. Créez un dépôt **privé** sur github.com, nom suggéré : `voixafrica-plus`.
2. Dans le terminal, à la racine du projet :

```bash
git remote add origin https://github.com/VOTRE_COMPTE/voixafrica-plus.git
git push -u origin main
```

Variante SSH :

```bash
git remote add origin git@github.com:VOTRE_COMPTE/voixafrica-plus.git
git push -u origin main
```

3. Vérifiez que `.env`, `node_modules`, `.next` n'apparaissent pas sur GitHub.

## 3. Connecter GitHub à Vercel

1. Allez sur **vercel.com** → **Continue with GitHub** → autorisez Vercel.
2. **Add New… → Project**.
3. Importez le dépôt `voixafrica-plus`.
4. Réglages du projet :
   - **Framework Preset** : Next.js (détecté automatiquement)
   - **Root Directory** : `./`
   - **Build Command** : `npm run build`
   - **Install Command** : `npm install`
   - **Output Directory** : laisser vide
   - **Node.js Version** : **22.x** (déjà imposé par `engines` dans `package.json`)
5. Ouvrez **Environment Variables** et ajoutez les variables du tableau.
   - Pour `NEXT_PUBLIC_SITE_URL`, choisissez uniquement **Production**.
   - Les autres variables obligatoires : cochez **Production** et **Preview**.
6. Cliquez **Deploy**.

Le build exécute automatiquement :

```text
postinstall : prisma skills sync (ignoré en cas d'échec)
prebuild    : prisma contract emit
build       : next build
```

Aucune connexion base n'est nécessaire pendant le build.

Notes Vercel :

- Les images sont limitées à **4 Mo** (la limite de corps de requête Vercel est
  4,5 Mo). Les anciens libellés « 5 Mo » ont été alignés.
- Supabase est en `eu-west-1`. Si votre plan Vercel le permet, choisissez une
  région proche (Dublin) pour réduire la latence ; sinon la région par défaut
  fonctionne.
- Les routes IA/TTS/WhatsApp déclarent `maxDuration = 60`.

## 4. Après le premier déploiement

1. Ouvrez l'URL fournie par Vercel.
2. Vérifiez la santé du déploiement :

```text
https://VOTRE-URL.vercel.app/api/health
```

Réponse attendue :

```json
{
  "ok": true,
  "database": true,
  "anthropic": true,
  "supabaseStorage": true,
  "site": "https://VOTRE-URL.vercel.app",
  "localLanguages": false
}
```

Si `database` est `false`, corrigez `DATABASE_URL` avant de continuer.

3. Testez :
   - `/` accueil ;
   - `/verification` (FR/EN uniquement) ;
   - `/admin/login` ;
   - `/manifest.webmanifest` ;
   - `/sitemap.xml` ;
   - `/robots.txt`.
4. Si vous utilisez un domaine personnalisé :
   - Vercel → Project → Settings → Domains → ajoutez le domaine ;
   - mettez à jour `NEXT_PUBLIC_SITE_URL` avec ce domaine ;
   - **redéployez** (Deployments → Redeploy).

## 5. Base Supabase de production

- Si Vercel utilise **le même projet Supabase** que votre `.env` local : rien
  à migrer, les données et le compte admin existent déjà.
- Si vous créez un **nouveau projet Supabase de production** :
  1. Renseignez `DATABASE_URL` (session pooler, port 5432) et `DIRECT_URL`
     dans un `.env.production` local (non commité).
  2. Appliquez le schéma :
     ```bash
     ./node_modules/.bin/prisma contract emit
     ./node_modules/.bin/prisma db update --db "$DIRECT_URL"
     ```
  3. Créez le bucket public `media` dans Supabase Storage.
  4. Créez le compte admin :
     ```bash
     node --env-file=.env.production prisma/create-admin.mjs admin@voixafrica.plus 'MotDePasseFort'
     ```
- Le bucket `media` doit être **public** pour que les images d'articles,
  portraits et visuels publicitaires s'affichent.

## 6. WhatsApp (plus tard)

Quand vous activerez le bot :

1. Ajoutez les 4 variables `WHATSAPP_*` dans Vercel (Production).
2. Redéployez.
3. Dans Meta for Developers → WhatsApp → Configuration :
   - Callback URL : `https://VOTRE-DOMAINE/api/whatsapp/webhook`
   - Verify token : la même valeur que `WHATSAPP_VERIFY_TOKEN`
   - Abonnez-vous au champ `messages`.
4. Si la **Deployment Protection** de Vercel est active, elle peut bloquer les
   appels de Meta. Désactivez-la pour cette route ou utilisez un bypass token.
5. Vérifiez avec :
   ```bash
   curl "https://VOTRE-DOMAINE/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=VOTRE_TOKEN&hub.challenge=test"
   ```
   La réponse doit être `test`.

## 7. Assistant IA

- `ANTHROPIC_API_KEY` est indispensable ; sans elle, `/api/factcheck` renvoie
  `503` avec un message explicite.
- La route `POST /api/factcheck` a `maxDuration = 60`. Sur Vercel Hobby, une
  vérification avec recherche web prend généralement 20 à 40 secondes.
- En cas de dépassement régulier, passez au plan supérieur ou réduisez
  `max_uses` de l'outil `web_search` dans `lib/factcheck.ts`.
- Limite anti-abus : 6 vérifications par minute et par IP.

## 8. Sécurité et exploitation

- `AUTH_SECRET` différent du local est recommandé ; le changer déconnecte les
  sessions admin.
- Ne partagez jamais `SUPABASE_SERVICE_ROLE_KEY` : elle contourne les règles
  Supabase.
- Le cookie de session admin est `httpOnly`, `secure` en production,
  `SameSite=Lax`.
- Les en-têtes de sécurité et le cache du service worker sont configurés dans
  `next.config.ts`.
- Sauvegardez la base Supabase (backups activés) avant toute migration.

## 9. Dépannage

| Symptôme | Cause probable | Correction |
|---|---|---|
| `/api/health` → `503` | `DATABASE_URL` incorrecte, Supabase en pause, mot de passe non encodé | Recopier la session pooler (port 5432), encoder les caractères spéciaux du mot de passe |
| Build échoue sur `prisma contract emit` | `prisma` absent ou Node trop ancien | Vérifier `dependencies.prisma`, Node 22.x |
| Connexion admin en boucle | `AUTH_SECRET` absent ou cookies d'un ancien domaine | Renseigner `AUTH_SECRET`, vider les cookies, se reconnecter |
| Images Supabase cassées | bucket `media` privé ou `SUPABASE_URL` erronée | Rendre le bucket public, vérifier l'URL |
| IA → `503` | `ANTHROPIC_API_KEY` absente | Ajouter la clé et redéployer |
| IA → timeout | recherche trop longue | Passer au plan Vercel supérieur ou réduire `max_uses` |
| Ancienne version affichée | service worker / cache navigateur | `Cmd+Shift+R` une fois |
| Langues locales absentes | comportement attendu | `NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES=false` |

## 10. Checklist finale

- [ ] Dépôt GitHub privé créé, `main` poussée
- [ ] Projet Vercel importé
- [ ] `DATABASE_URL`, `AUTH_SECRET`, `SUPABASE_URL`,
      `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`,
      `ANTHROPIC_API_KEY`, `NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES=false`
      ajoutées
- [ ] Build Vercel vert
- [ ] `/api/health` → `ok: true`
- [ ] Accueil, `/verification`, `/admin/login`, sitemap, manifest testés
- [ ] Domaine personnalisé ajouté puis `NEXT_PUBLIC_SITE_URL` mis à jour et
      redéploiement effectué
- [ ] Compte admin de production créé
- [ ] Backups Supabase activés
