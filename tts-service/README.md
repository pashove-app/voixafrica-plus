# Voix locales auto-hébergées — bambara et wolof

Deux services TTS **gratuits, sans limite de caractères**, à faire tourner sur
votre machine ou un serveur. Le site Next.js les appelle via `TTS_BAMBARA_URL`
et `TTS_WOLOF_URL` : aucun frais par caractère, aucune clé API obligatoire.

## Modèles et licences

| Langue | Modèle par défaut | Taille | Licence | Remarque |
|---|---|---|---|---|
| Bambara | `facebook/mms-tts-bam` (VITS) | ~144 Mo | **CC BY-NC 4.0** | Gratuit, rapide sur CPU, **non commercial** |
| Bambara (alt.) | `ynnov/ekodi-bambara-tts` (VITS) | ~150 Mo | **CC BY-NC 4.0** | Même famille, voix différente |
| Wolof | `CONCREE/Adia_TTS` (Parler-TTS, 0,9 B) | ~1,88 Go | **Apache 2.0** | Usage commercial autorisé ; GPU recommandé |
| Wolof (alt.) | `bilalfaye/speecht5_tts_wolof` | ~500 Mo | MIT (à vérifier sur la fiche) | Plus léger, qualité à tester |

### Si VoixAfrica+ est commercial (publicité, Pashove, contenus sponsorisés)

Les modèles bambara **CC BY-NC** ne suffisent pas. Deux options libres :

1. **Panga-Azazia/Wuro-Nucobiyo-Tanle** — Apache 2.0, 3 B paramètres, bambara
   + wolof + français, 24 kHz. Lourd (GPU 8–24 Go), mais licence commerciale.
   Accès *gated* sur Hugging Face : accepter les conditions et fournir
   `HF_TOKEN`.
2. **Entraîner notre propre VITS bambara** sur le corpus **WAXAL**
   (`google/WaxalNLP`, CC BY-SA 4.0, ~250 h TTS dont le bambara). Le modèle
   dérivé doit rester en CC BY-SA 4.0, ce qui autorise l'usage commercial.
   Recette : [`ylacombe/finetune-hf-vits`](https://github.com/ylacombe/finetune-hf-vits)
   et le checkpoint `rnjema-unima/mms-tts-bam-baseline`.

Tant que le site n'est pas monétisé, les modèles CC BY-NC sont utilisables ;
dès qu'il génère des revenus, passez à Panga-Azazia ou à un modèle entraîné
sur WAXAL.

## Hugging Face Spaces : ce qui est possible en 2026

Depuis juillet 2026, **Hugging Face exige un abonnement PRO** (ou Team /
Enterprise) pour créer un nouveau Space **Docker** ou **Gradio** sur
`cpu-basic`. Test effectué avec un compte gratuit :

```json
{"error":"Static Spaces are free for everyone, but hosting Gradio and Docker
Spaces on free cpu-basic requires a PRO subscription."}
```

Les comptes gratuits peuvent seulement :

- créer des **Static Spaces** (pas de serveur) ;
- créer jusqu'à **2 Spaces Gradio ZeroGPU**, mais avec un quota GPU très
  limité (quelques minutes par jour et par visiteur) : inadapté à un service
  TTS public.

Conclusion : pour un hébergement **réellement gratuit**, utilisez Docker sur
une machine que vous contrôlez (Mac avec assez d'espace, mini-PC, ou VM
gratuite type Oracle Cloud Always Free) et exposez-la en HTTPS. Pour un Space
Hugging Face, il faut un plan PRO (~9 $/mois, sans frais par caractère).

## Démarrage

Prérequis : Docker Desktop (Mac/Windows) ou Docker Engine + Compose (Linux).

```bash
cd tts-service
docker compose up -d --build
```

- Bambara : `http://localhost:8081` (`POST /synthesize`, `GET /health`)
- Wolof : `http://localhost:8082` (`POST /predict`, `GET /health`)

Test :

```bash
curl -X POST http://localhost:8081/synthesize \
  -H 'Content-Type: application/json' \
  -d '{"text":"Mali faaba ye Bamako ye."}' --output bambara.wav

curl -X POST http://localhost:8082/predict \
  -H 'Content-Type: application/json' \
  -d '{"text":"Péyu Senegaal mooy Dakar."}' --output wolof.wav
```

Le premier démarrage télécharge les modèles (144 Mo pour le bambara, 1,88 Go
pour le wolof) dans des volumes Docker. Comptez plusieurs minutes.

## Branchement sur le site

Dans `.env` à la racine :

```env
TTS_BAMBARA_URL=http://localhost:8081
TTS_WOLOF_URL=http://localhost:8082
```

Redémarrez `npm run dev` (ou `npm start`). La page `/verification` utilise
automatiquement ces services ; `GET /api/tts` renvoie `{"bm":true,"wo":true}`.

## Performances

- **Bambara (VITS, 144 Mo)** : quelques secondes par phrase sur CPU. Idéal
  pour un petit serveur.
- **Wolof (Adia, 0,9 B)** : prévu pour GPU (environ 20 s par phrase sur GPU
  selon la fiche du modèle). Sur CPU, comptez beaucoup plus lentement. Pour un
  usage fluide, prévoyez un GPU NVIDIA et le Dockerfile CUDA du dépôt
  `sudoping01/adia-inference-server`.
- Les services découpent automatiquement les réponses longues et recollent
  l'audio ; il n'y a **aucune limite de caractères côté fournisseur**.

## Sécurité et production

- Ne exposez pas les ports 8081/8082 publiquement : le site Next.js doit être
  le seul à les appeler (réseau Docker interne, pare-feu, ou même machine).
- Pour un déploiement Vercel, les services doivent tourner ailleurs (VPS,
  Render, Fly.io, serveur maison) et être accessibles en HTTPS privé.
  `TTS_*_URL` pointera vers ces adresses.
- Le coût restant est celui de l'hébergement (machine/GPU), pas des
  caractères. Aucune dépendance à Svara, Soynade, Google ou OpenAI n'est
  nécessaire.

## Fichiers

```
tts-service/
├── docker-compose.yml
├── bambara/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app.py          # VITS + segmentation + WAV
└── wolof/
    └── Dockerfile      # serveur Adia_TTS (MIT) + modèle Apache 2.0
```
