# VoixAfrica+

Média panafricain : actualités, culture, musique, sport, Hall of Fame, Honors et
assistant de vérification des faits.

## Démarrage

```bash
npm install
cp .env.example .env   # renseigner DATABASE_URL, DIRECT_URL, AUTH_SECRET, Supabase
npm run db:emit
npm run dev            # http://localhost:3000
```

Compte admin : créer ou mettre à jour un utilisateur avec
`node --env-file=.env prisma/create-admin.mjs email 'motdepasse'`, puis se
connecter sur `/admin/login`.

## Administration

| Section | Adresse | Rôle |
|---|---|---|
| Tableau de bord | `/admin` | Vue d'ensemble |
| Page d'accueil | `/admin/accueil` | 5 diapositives (images, textes FR/EN, liens), blocs Hall of Fame et Pashove |
| Images des pages | `/admin/images` | Images d'en-tête de toutes les pages publiques (upload ou URL) |
| Articles | `/admin/articles` | Rédaction, éditeur riche, image, publication |
| Événements | `/admin/evenements` | CRUD, description riche, image |
| Pays | `/admin/pays` | Description riche par pays |
| Hall of Fame | `/admin/hall-of-fame` | CRUD, portrait, description riche, source officielle |
| Honors | `/admin/honors` | Modération et phases (propositions / vote / résultats) |
| Régie pub | `/admin/publicites` | Campagnes sponsorisées, emplacements, dates, visuels |
| Réglages | `/admin/settings` | Bandeau EN DIRECT, réseaux sociaux, WhatsApp, PWA |
| Vérification IA | `/admin/verification` | État de configuration de l'assistant et du webhook WhatsApp |

## Assistant Vérif (IA)

- Page publique : `/verification` — **FR et EN actifs**. Le bambara et le
  wolof sont **temporairement désactivés** (`NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES=false`)
  le temps de valider traductions et voix avec des locuteurs natifs. Le code
  reste en place et se réactive avec le drapeau.
- Bambara et wolof (quand activés) : la vérification est d'abord rédigée en
  **français simple** (pour la précision des faits), puis traduite par
  **Google Translate** si `GOOGLE_TRANSLATE_API_KEY` est présent, sinon par
  Claude avec un prompt de traduction spécialisé. La **version française de
  référence** reste toujours affichée pour vérifier le sens.
- Voix locales (dormantes tant que les langues sont désactivées) :
  **services auto-hébergés gratuits et illimités** dans `tts-service/`
  (`docker compose up -d --build`), appelés via `TTS_BAMBARA_URL` et
  `TTS_WOLOF_URL`. Modèles : MMS-TTS-bam (bambara, CC BY-NC 4.0) et Adia_TTS
  (wolof, Apache 2.0). Aucun coût par caractère. Les clés Svara/Soynade
  restent un fallback payant optionnel. Sans service, la lecture locale est
  désactivée : aucune voix française n'est utilisée pour prononcer du bambara
  ou du wolof.
- API : `POST /api/factcheck` — Claude Opus 5.5 + recherche web, 6 requêtes par
  minute et par IP. `POST /api/tts` — synthèse vocale locale.
- WhatsApp : `GET/POST /api/whatsapp/webhook`.

Variables d'environnement :

```env
ANTHROPIC_API_KEY=
GOOGLE_TRANSLATE_API_KEY=
NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES=false
TTS_BAMBARA_URL=http://localhost:8081
TTS_WOLOF_URL=http://localhost:8082
# Fallback payant optionnel :
SVARA_API_KEY=
SVARA_VOICE=sv_4ah79xne
SOYNADE_API_KEY=
SOYNADE_VOICE=female-1
WHATSAPP_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_VERIFY_TOKEN=
WHATSAPP_APP_SECRET=
```

Sans `ANTHROPIC_API_KEY`, la page reste accessible mais l'API répond que le
service n'est pas configuré. Pour WhatsApp, renseigner l'URL
`https://votre-domaine/api/whatsapp/webhook` dans Meta for Developers et le même
jeton de vérification. Les notes vocales WhatsApp nécessitent un service de
transcription externe (non branché).

## Internationalisation

La langue est mémorisée dans le cookie `NEXT_LOCALE` (bascule FR/EN dans
l'en-tête). Sont traduits : navigation, accueil, articles, rubriques, Honors.
Les pages éditoriales statiques restent en français.

## PWA

Le manifest et l'icône sont pilotés depuis `/admin/settings`. Le service worker
`public/sw.js` conserve les 10 derniers articles lus et la page `/offline` ; il
n'est enregistré qu'en production (`npm run build && npm start`).
